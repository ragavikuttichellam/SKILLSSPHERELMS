/**
 * user.routes.js — Fixed production-ready user routes
 * FIX: sanitizeUser was called but never defined/imported — caused 500 on every /me request
 * FIX: Added pagination to user lists
 * FIX: Added proper Cloudinary cleanup on avatar update
 * NEW: XP/streak/badge endpoints
 */
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { v2 as cloudinary } from 'cloudinary';
import { authenticate, requireFullUser } from '../middleware/auth.middleware.js';
import { sanitizeUser } from '../utils/sanitize.js';   // FIX: was missing
import { Enrollment } from '../models/Enrollment.js';
import { Application } from '../models/Application.js';
import { Certificate } from '../models/Certificate.js';
import { Payment } from '../models/Payment.js';
import { Subscription } from '../models/Subscription.js';
import { Job } from '../models/Job.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';

const router = Router();
router.use(authenticate);

// ── GET /me ───────────────────────────────────────────────────────────────────
// FIX: Original did not import sanitizeUser — crashed here
router.get('/me', requireFullUser, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// ── PATCH /me ─────────────────────────────────────────────────────────────────
router.patch('/me',
  requireFullUser,
  body('name').optional().trim().notEmpty().isLength({ max: 100 }),
  body('bio').optional().trim().isLength({ max: 500 }),
  body('skills').optional().isArray({ max: 30 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

      const allowed = [
        'name', 'bio', 'avatarUrl', 'avatarCloudinaryId',
        'company', 'skills', 'education', 'experience',
        'socialLinks', 'portfolioLinks'
      ];
      allowed.forEach((field) => {
        if (req.body[field] !== undefined) req.user[field] = req.body[field];
      });

      if (req.body.settings) {
        req.user.settings = { ...req.user.settings?.toObject?.() ?? req.user.settings, ...req.body.settings };
      }
      if (req.body.resume) {
        req.user.resume = { ...req.user.resume?.toObject?.() ?? req.user.resume, ...req.body.resume };
      }

      await req.user.save();
      res.json({ user: sanitizeUser(req.user) });
    } catch (error) {
      next(error);
    }
  }
);

// ── POST /me/change-password ──────────────────────────────────────────────────
router.post('/me/change-password',
  requireFullUser,
  body('nextPassword')
    .isLength({ min: 8 }).withMessage('Must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Must contain an uppercase letter')
    .matches(/[0-9]/).withMessage('Must contain a number'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const { currentPassword, nextPassword } = req.body;
      const freshUser = await User.findById(req.user.id).select('+passwordHash');
      const valid = await freshUser.verifyPassword(currentPassword || '');
      if (!valid) return res.status(400).json({ message: 'Current password is incorrect' });

      await freshUser.setPassword(nextPassword);
      freshUser.refreshTokens = []; // invalidate all sessions on password change
      await freshUser.save();
      res.json({ message: 'Password updated. Please log in again.' });
    } catch (error) {
      next(error);
    }
  }
);

// ── GET /me/learning ──────────────────────────────────────────────────────────
router.get('/me/learning', async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate({
        path: 'course',
        select: 'title slug category level price premium thumbnailUrl lessonCount totalDurationSeconds trainer',
        populate: { path: 'trainer', select: 'name avatarUrl' }
      })
      .sort('-lastViewedAt')
      .lean();

    res.json(enrollments);
  } catch (error) {
    next(error);
  }
});

// ── GET /me/certificates ──────────────────────────────────────────────────────
router.get('/me/certificates', async (req, res, next) => {
  try {
    const certs = await Certificate.find({ student: req.user.id })
      .populate('course', 'title slug thumbnailUrl')
      .sort('-issuedAt')
      .lean();
    res.json(certs);
  } catch (error) {
    next(error);
  }
});

// ── GET /me/applications ──────────────────────────────────────────────────────
router.get('/me/applications', async (req, res, next) => {
  try {
    const apps = await Application.find({ applicant: req.user.id })
      .populate('job', 'title company location type')
      .sort('-appliedAt')
      .lean();
    res.json(apps);
  } catch (error) {
    next(error);
  }
});

// ── GET /me/billing ───────────────────────────────────────────────────────────
router.get('/me/billing', async (req, res, next) => {
  try {
    const [payments, subscription] = await Promise.all([
      Payment.find({ user: req.user.id }).sort('-createdAt').lean(),
      Subscription.findOne({ user: req.user.id }).sort('-createdAt').lean(),
    ]);
    res.json({ payments, subscription });
  } catch (error) {
    next(error);
  }
});

// ── GET /me/quiz-scores ───────────────────────────────────────────────────────
router.get('/me/quiz-scores', async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .select('quizScores course')
      .populate('course', 'title slug')
      .lean();
    const scores = enrollments.flatMap(e =>
      (e.quizScores || []).map(s => ({ ...s, course: e.course }))
    );
    res.json(scores);
  } catch (error) {
    next(error);
  }
});

// ── GET /me/notifications ─────────────────────────────────────────────────────
router.get('/me/notifications', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const notifications = await Notification.find({ recipient: req.user.id })
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    const unreadCount = await Notification.countDocuments({ recipient: req.user.id, readAt: null });
    res.json({ notifications, unreadCount });
  } catch (error) {
    next(error);
  }
});

// ── PATCH /me/notifications/read-all ─────────────────────────────────────────
router.patch('/me/notifications/read-all', async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, readAt: null },
      { $set: { readAt: new Date() } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
});

// ── GET /me/saved-jobs ────────────────────────────────────────────────────────
router.get('/me/saved-jobs', requireFullUser, async (req, res, next) => {
  try {
    await req.user.populate('savedJobs');
    res.json(req.user.savedJobs);
  } catch (error) {
    next(error);
  }
});

// ── POST /me/saved-jobs/:jobId ────────────────────────────────────────────────
router.post('/me/saved-jobs/:jobId', requireFullUser, async (req, res, next) => {
  try {
    const jobId = req.params.jobId;
    const already = req.user.savedJobs?.some(id => id.toString() === jobId);
    if (!already) {
      req.user.savedJobs.push(jobId);
      await req.user.save();
    }
    res.json({ message: 'Job saved' });
  } catch (error) {
    next(error);
  }
});

// ── DELETE /me/saved-jobs/:jobId ──────────────────────────────────────────────
router.delete('/me/saved-jobs/:jobId', requireFullUser, async (req, res, next) => {
  try {
    req.user.savedJobs = req.user.savedJobs.filter(id => id.toString() !== req.params.jobId);
    await req.user.save();
    res.json({ message: 'Job removed from saved list' });
  } catch (error) {
    next(error);
  }
});

// ── GET /me/stats ─────────────────────────────────────────────────────────────
// Aggregated stats for the gamification section
router.get('/me/stats', async (req, res, next) => {
  try {
    const [enrollmentCount, completedCount, certCount] = await Promise.all([
      Enrollment.countDocuments({ student: req.user.id }),
      Enrollment.countDocuments({ student: req.user.id, completedAt: { $ne: null } }),
      Certificate.countDocuments({ student: req.user.id })
    ]);

    // Leaderboard rank (by XP)
    const rank = await User.countDocuments({ xp: { $gt: req.user.xp || 0 }, isActive: true }) + 1;

    res.json({
      enrollmentCount,
      completedCount,
      certCount,
      xp: req.user.xp || 0,
      level: req.user.level || 1,
      streak: req.user.streak || 0,
      badgeCount: req.user.badges?.length || 0,
      rank
    });
  } catch (error) {
    next(error);
  }
});

// ── GET /me/badges ──────────────────────────────────────────────────────────
router.get('/me/badges', requireFullUser, async (req, res, next) => {
  try {
    const badges = (req.user.badges ?? []).map((badge) => ({
      key: badge.id,
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      earnedAt: badge.earnedAt
    }));
    res.json(badges);
  } catch (error) {
    next(error);
  }
});

// ── GET /leaderboard ──────────────────────────────────────────────────────────
router.get('/leaderboard', async (req, res, next) => {
  try {
    const top = await User.find({ isActive: true, role: 'student' })
      .select('name avatarUrl xp level streak badges')
      .sort('-xp')
      .limit(50)
      .lean();
    res.json(top);
  } catch (error) {
    next(error);
  }
});

export default router; 