import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate, requireFullUser } from '../middleware/auth.middleware.js';
import { Enrollment } from '../models/Enrollment.js';
import { Application } from '../models/Application.js';
import { Certificate } from '../models/Certificate.js';
import { Payment } from '../models/Payment.js';
import { Subscription } from '../models/Subscription.js';
import { Job } from '../models/Job.js';

const router = Router();

// Routes that only READ req.user fields from the JWT payload need only `authenticate`.
// Routes that call req.user.save() or req.user.populate() need `requireFullUser`
// because the lean JWT object doesn't have Mongoose methods.

router.get('/me', authenticate, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.patch('/me', authenticate, requireFullUser, async (req, res, next) => {
  try {
    const allowed = [
      'name', 'avatarUrl', 'company', 'skills',
      'education', 'experience', 'socialLinks', 'portfolioLinks'
    ];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    });

    if (req.body.settings) {
      req.user.settings = { ...req.user.settings, ...req.body.settings };
    }
    if (req.body.resume) {
      req.user.resume = { ...req.user.resume, ...req.body.resume };
    }

    await req.user.save();
    res.json({ user: sanitizeUser(req.user) });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/me/change-password',
  authenticate,
  body('nextPassword')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { currentPassword, nextPassword } = req.body;
      // Always fetch a fresh document with passwordHash — never trust the cached req.user for auth ops.
      const freshUser = await req.user.constructor.findById(req.user.id).select('+passwordHash');
      const valid = await freshUser.verifyPassword(currentPassword || '');
      if (!valid) return res.status(400).json({ message: 'Current password is incorrect' });

      await freshUser.setPassword(nextPassword);
      await freshUser.save();
      res.json({ message: 'Password updated' });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/me/learning', authenticate, async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate({
        path: 'course',
        select: 'title slug category level price premium thumbnailUrl lessons trainer',
        populate: { path: 'trainer', select: 'name avatarUrl' }
      })
      .sort('-lastViewedAt');
    res.json(enrollments);
  } catch (error) {
    next(error);
  }
});

router.get('/me/recently-viewed', authenticate, requireFullUser, async (req, res, next) => {
  try {
    await req.user.populate({
      path: 'recentViewedCourses.course',
      select: 'title slug thumbnailUrl level category'
    });
    res.json(req.user.recentViewedCourses);
  } catch (error) {
    next(error);
  }
});

router.get('/me/applications', authenticate, async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate('job', 'title companyName location status slug')
      .sort('-createdAt');
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

router.patch('/me/applications/:id/withdraw', authenticate, async (req, res, next) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, student: req.user.id },
      { status: 'withdrawn' },
      { new: true }
    ).populate('job', 'title companyName location status slug');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json(application);
  } catch (error) {
    next(error);
  }
});

router.get('/me/saved-jobs', authenticate, requireFullUser, async (req, res, next) => {
  try {
    await req.user.populate({
      path: 'savedJobs',
      select: 'title slug companyName location remote skills salaryRange status'
    });
    res.json(req.user.savedJobs.filter((job) => job.status === 'approved'));
  } catch (error) {
    next(error);
  }
});

router.post('/me/saved-jobs/:id', authenticate, requireFullUser, async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, status: 'approved' }).select('_id');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    req.user.savedJobs.addToSet(job._id);
    await req.user.save();
    res.status(201).json({ savedJobIds: req.user.savedJobs });
  } catch (error) {
    next(error);
  }
});

router.delete('/me/saved-jobs/:id', authenticate, requireFullUser, async (req, res, next) => {
  try {
    req.user.savedJobs.pull(req.params.id);
    await req.user.save();
    res.json({ savedJobIds: req.user.savedJobs });
  } catch (error) {
    next(error);
  }
});

router.get('/me/certificates', authenticate, async (req, res, next) => {
  try {
    const certificates = await Certificate.find({ user: req.user.id })
      .populate('course', 'title slug')
      .sort('-issuedAt');
    res.json(certificates);
  } catch (error) {
    next(error);
  }
});

router.get('/me/billing', authenticate, async (req, res, next) => {
  try {
    const [payments, subscription] = await Promise.all([
      Payment.find({ user: req.user.id }).sort('-createdAt'),
      Subscription.findOne({ user: req.user.id }).sort('-createdAt')
    ]);
    res.json({ payments, subscription });
  } catch (error) {
    next(error);
  }
});

// Quiz scores — stored on Enrollment as quizAttempts array
router.get('/me/quiz-scores', authenticate, async (req, res, next) => {
  try {
    const { Enrollment } = await import('../models/Enrollment.js');
    const enrollments = await Enrollment.find({ student: req.user.id })
      .select('quizAttempts course')
      .populate('course', 'title slug');

    const scores = enrollments.flatMap((e) =>
      (e.quizAttempts || []).map((attempt) => ({
        courseId:  e.course?._id,
        title:     e.course?.title || 'Quiz',
        score:     attempt.score ?? 0,
        submittedAt: attempt.submittedAt,
      }))
    ).sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));

    res.json(scores);
  } catch (error) {
    next(error);
  }
});

export default router;

function sanitizeUser(user) {
  return {
    id: user.id || user._id,
    _id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    company: user.company,
    skills: user.skills,
    education: user.education,
    experience: user.experience,
    socialLinks: user.socialLinks,
    portfolioLinks: user.portfolioLinks,
    settings: user.settings,
    resume: user.resume,
    enrolledCourses: user.enrolledCourses,
    savedJobs: user.savedJobs,
    // Gamification — needed by Dashboard & Badges
    xp: user.xp ?? 0,
    level: user.level ?? 1,
    streak: user.streak ?? 0,
    badges: user.badges ?? [],
    // Referral — needed by Referrals page
    referralCode: user.referralCode,
    referralCount: user.referralCount ?? 0,
  };
}
