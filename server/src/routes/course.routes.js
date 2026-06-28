import { Router } from 'express';
import mongoose from 'mongoose';
import { body, validationResult } from 'express-validator';
import { Course } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { User } from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { buildSearchRegex } from '../utils/safeRegex.js';
import { ROLES } from '../constants/roles.js';

const router = Router();

// ── Helpers ───────────────────────────────────────────────────────────────────

// FIX: merged $pull + $push into a single pipeline update to avoid two round-trips
async function pushRecentCourse(userId, courseId, lessonId) {
  await User.updateOne(
    { _id: userId },
    [
      {
        $set: {
          recentViewedCourses: {
            $slice: [
              {
                $concatArrays: [
                  [{ course: new mongoose.Types.ObjectId(courseId), lessonId: lessonId ?? null, viewedAt: new Date() }],
                  {
                    $filter: {
                      input: '$recentViewedCourses',
                      cond: { $ne: ['$$this.course', new mongoose.Types.ObjectId(courseId)] }
                    }
                  }
                ]
              },
              8
            ]
          }
        }
      }
    ]
  );
}

const reviewValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('headline').optional().trim().isLength({ max: 150 }),
  body('comment').optional().trim().isLength({ max: 2000 })
];

// ── Routes ────────────────────────────────────────────────────────────────────

router.get('/', async (req, res, next) => {
  try {
    const query = { published: true };
    if (req.query.category) query.category = req.query.category;
    if (req.query.level) query.level = req.query.level;
    if (req.query.search) {
      const sr = buildSearchRegex(req.query.search);
      if (sr) query.$or = [{ title: sr }, { description: sr }];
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
    // FIX: removed console.log("COURSE RESPONSE =", course)

    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) {
    next(error);
  }
});


// ── Admin: Create course ──────────────────────────────────────────────────────
router.post('/', authenticate, authorize(ROLES.ADMIN, ROLES.TRAINER), async (req, res, next) => {
  try {
    const { title, description, price, category, level, thumbnail, thumbnailUrl, lessons } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Title is required' });

    // Build slug from title
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const count = await Course.countDocuments({ slug: { $regex: `^${baseSlug}` } });
    const slug = count ? `${baseSlug}-${count}` : baseSlug;

    const course = new Course({
      title: title.trim(),
      slug,
      description: description?.trim() || '',
      price: Number(price) || 0,
      category: category || 'Web Development',
      level: level || 'beginner',
      thumbnailUrl: (thumbnailUrl || thumbnail)?.trim() || '',
      trainer: req.user._id,
      lessons: lessons || [],
      published: false,
    });

    await course.save();
    await course.populate('trainer', 'name avatarUrl');
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
});

// ── Admin: Delete course ──────────────────────────────────────────────────────
router.delete('/:id', authenticate, authorize(ROLES.ADMIN), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    await Course.deleteOne({ _id: req.params.id });
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// FIX: changed POST '/' to POST '/:id/enroll' so req.params.id is available
router.post('/:id/enroll', authenticate, authorize(ROLES.STUDENT), async (req, res, next) => {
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

    // FIX: single atomic update instead of two sequential updateOne calls
    await pushRecentCourse(req.user.id, course.id, enrollment.lastLessonId);

    const sortedLessons = [...course.lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const activeLesson =
      sortedLessons.find((lesson) => lesson.id === enrollment.lastLessonId?.toString()) ||
      sortedLessons[0] ||
      null;

    res.json({
      course,
      enrollment,
      activeLesson,
      nextLesson:
        sortedLessons.find(
          (lesson) => !enrollment.completedLessons.some((id) => id.toString() === lesson.id)
        ) || null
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
    if (!mongoose.Types.ObjectId.isValid(lessonId))
      return res.status(400).json({ message: 'Valid lessonId is required' });

    const lessonExists = course.lessons.some((lesson) => lesson.id === lessonId);
    if (!lessonExists)
      return res.status(400).json({ message: 'Lesson does not belong to this course' });

    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.id });
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found' });

    const completedLessonIds = new Set(
      enrollment.completedLessons.map((id) => id.toString())
    );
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

    // FIX: single atomic update instead of two sequential updateOne calls
    await pushRecentCourse(req.user.id, req.params.id, lessonId);

    res.json(enrollment);
  } catch (error) {
    next(error);
  }
});

// FIX: added reviewValidation — rating clamped to 1–5, headline/comment length-checked
router.post('/:id/reviews', authenticate, authorize(ROLES.STUDENT), reviewValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.params.id });
    if (!enrollment)
      return res.status(403).json({ message: 'Enroll in this course before reviewing it' });

    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    course.reviews = course.reviews.filter(
      (review) => review.user.toString() !== req.user.id
    );
    course.reviews.push({
      user: req.user.id,
      rating: Number(req.body.rating),   // FIX: validated above, no || 5 fallback masking bad input
      headline: req.body.headline,
      comment: req.body.comment
    });
    course.ratingCount = course.reviews.length;
    course.ratingAverage = course.reviews.length
      ? course.reviews.reduce((sum, r) => sum + r.rating, 0) / course.reviews.length
      : 0;

    await course.save();
    await course.populate('reviews.user', 'name');
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
});

export default router;