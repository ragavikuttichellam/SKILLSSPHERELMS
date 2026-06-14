import { Router } from 'express';
import mongoose from 'mongoose';
import { Course } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { User } from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const query = { published: true };
    if (req.query.category) query.category = req.query.category;
    if (req.query.level) query.level = req.query.level;
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const courses = await Course.find(query)
      .populate('trainer', 'name avatarUrl')
      .sort('-createdAt');

    res.json(courses);
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug, published: true })
      .populate('trainer', 'name avatarUrl')
      .populate('reviews.user', 'name avatarUrl');
       console.log("COURSE RESPONSE =", course);

    if (!course) return res.status(404).json({ message: 'Course not found' });

    res.json(course);
  } catch (error) {
    next(error);
  }
});


router.post('/', authenticate, authorize(ROLES.STUDENT), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .select('price premium published title slug');

    if (!course || !course.published) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const enrollment = await Enrollment.findOneAndUpdate(
      { student: req.user.id, course: course.id },
      { $setOnInsert: { student: req.user.id, course: course.id, lastViewedAt: new Date() } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    await User.updateOne(
      { _id: req.user.id },
      { $addToSet: { enrolledCourses: course.id } }
    );

    res.status(201).json({ enrollment, course });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/learning', authenticate, authorize(ROLES.STUDENT, ROLES.ADMIN), async (req, res, next) => {
  try {
    const [course, enrollment] = await Promise.all([
      Course.findById(req.params.id).populate('trainer', 'name avatarUrl'),
      Enrollment.findOne({ student: req.user.id, course: req.params.id })
    ]);

    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });

    await User.updateOne(
      { _id: req.user.id },
      {
        $pull: { recentViewedCourses: { course: course.id } }
      }
    );
    await User.updateOne(
      { _id: req.user.id },
      {
        $push: {
          recentViewedCourses: {
            $each: [{ course: course.id, lessonId: enrollment.lastLessonId, viewedAt: new Date() }],
            $position: 0,
            $slice: 8
          }
        }
      }
    );

    const sortedLessons = [...course.lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const activeLesson = sortedLessons.find((lesson) => lesson.id === enrollment.lastLessonId?.toString()) || sortedLessons[0] || null;

    res.json({
      course,
      enrollment,
      activeLesson,
      nextLesson: sortedLessons.find((lesson) => !enrollment.completedLessons.some((completedId) => completedId.toString() === lesson.id)) || null
    });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/progress', authenticate, authorize(ROLES.STUDENT), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id).select('lessons');
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const lessonId = req.body.lessonId?.toString();
    if (!mongoose.Types.ObjectId.isValid(lessonId)) return res.status(400).json({ message: 'Valid lessonId is required' });

    const lessonExists = course.lessons.some((lesson) => lesson.id === lessonId);
    if (!lessonExists) return res.status(400).json({ message: 'Lesson does not belong to this course' });

    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.id });
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });

    const completedLessonIds = new Set(enrollment.completedLessons.map((completedId) => completedId.toString()));
    if (req.body.completed !== false) {
      completedLessonIds.add(lessonId);
    }

    enrollment.completedLessons = [...completedLessonIds];
    enrollment.lastLessonId = lessonId;
    enrollment.lastViewedAt = new Date();
    enrollment.progressPercent = course.lessons.length
      ? Math.round((completedLessonIds.size / course.lessons.length) * 100)
      : 0;
    await enrollment.save();

    await User.updateOne(
      { _id: req.user.id },
      {
        $pull: { recentViewedCourses: { course: req.params.id } }
      }
    );
    await User.updateOne(
      { _id: req.user.id },
      {
        $push: {
          recentViewedCourses: {
            $each: [{ course: req.params.id, lessonId, viewedAt: new Date() }],
            $position: 0,
            $slice: 8
          }
        }
      }
    );

    res.json(enrollment);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/reviews', authenticate, authorize(ROLES.STUDENT), async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.id });
    if (!enrollment) return res.status(403).json({ message: 'Enroll in this course before reviewing it' });

    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    course.reviews = course.reviews.filter((review) => review.user.toString() !== req.user.id);
    course.reviews.push({
      user: req.user.id,
      rating: Number(req.body.rating) || 5,
      headline: req.body.headline,
      comment: req.body.comment
    });
    course.ratingCount = course.reviews.length;
    course.ratingAverage = course.reviews.length
      ? course.reviews.reduce((sum, review) => sum + review.rating, 0) / course.reviews.length
      : 0;
    await course.save();
    await course.populate('reviews.user', 'name');
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
});

export default router;
