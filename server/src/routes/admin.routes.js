import { Router } from 'express';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Job } from '../models/Job.js';
import { Payment } from '../models/Payment.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Application } from '../models/Application.js';
import { Notification } from '../models/Notification.js';
import { Certificate } from '../models/Certificate.js';
import { Subscription } from '../models/Subscription.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/analytics', async (_req, res, next) => {
  try {
    const [users, courses, jobs, applications, revenue, recentPayments, unreadNotifications] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
      Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Payment.find({ status: 'paid' }).sort('-createdAt').limit(6),
      Notification.countDocuments({ readAt: null })
    ]);
    res.json({
      users,
      courses,
      jobs,
      applications,
      revenue: revenue[0]?.total || 0,
      recentPayments,
      unreadNotifications
    });
  } catch (error) {
    next(error);
  }
});

router.get('/users', async (_req, res, next) => {
  try {
    res.json(await User.find().select('-passwordHash -refreshTokens').sort('-createdAt'));
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id', async (req, res, next) => {
  try {
    const allowed = ['role', 'isActive'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-passwordHash -refreshTokens');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.get('/instructors', async (_req, res, next) => {
  try {
    res.json(await User.find({ role: ROLES.TRAINER }).select('-passwordHash -refreshTokens').sort('-createdAt'));
  } catch (error) {
    next(error);
  }
});

router.get('/jobs', async (_req, res, next) => {
  try {
    res.json(await Job.find().populate('recruiter', 'name email company').sort('-createdAt'));
  } catch (error) {
    next(error);
  }
});

router.patch('/jobs/:id/moderate', async (req, res, next) => {
  try {
    res.json(await Job.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }));
  } catch (error) {
    next(error);
  }
});

router.get('/courses', async (_req, res, next) => {
  try {
    res.json(await Course.find().populate('trainer', 'name').sort('-createdAt'));
  } catch (error) {
    next(error);
  }
});

router.patch('/courses/:id', async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('trainer', 'name');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) {
    next(error);
  }
});

router.get('/applications', async (_req, res, next) => {
  try {
    res.json(
      await Application.find()
        .populate('job', 'title companyName slug')
        .populate('student', 'name email')
        .sort('-createdAt')
    );
  } catch (error) {
    next(error);
  }
});

router.patch('/applications/:id', async (req, res, next) => {
  try {
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )
      .populate('job', 'title companyName slug')
      .populate('student', 'name email');
    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json(application);
  } catch (error) {
    next(error);
  }
});

router.get('/certificates', async (_req, res, next) => {
  try {
    res.json(
      await Certificate.find()
        .populate('user', 'name email')
        .populate('course', 'title slug')
        .sort('-issuedAt')
    );
  } catch (error) {
    next(error);
  }
});

router.get('/payments', async (_req, res, next) => {
  try {
    res.json(await Payment.find().populate('user course', 'name title').sort('-createdAt').limit(100));
  } catch (error) {
    next(error);
  }
});

router.get('/billing', async (_req, res, next) => {
  try {
    const [payments, subscriptions] = await Promise.all([
      Payment.find().populate('user course', 'name title').sort('-createdAt').limit(100),
      Subscription.find().populate('user', 'name email').sort('-createdAt').limit(100)
    ]);
    res.json({ payments, subscriptions });
  } catch (error) {
    next(error);
  }
});

router.get('/settings', async (_req, res) => {
  res.json({
    platformName: 'SkillSphere',
    supportEmail: 'support@skillsphere.local',
    moderationMode: 'manual',
    registrationsEnabled: true
  });
});

router.patch('/settings', async (req, res) => {
  res.json({
    platformName: req.body.platformName || 'SkillSphere',
    supportEmail: req.body.supportEmail || 'support@skillsphere.local',
    moderationMode: req.body.moderationMode || 'manual',
    registrationsEnabled: req.body.registrationsEnabled ?? true
  });
});

router.get('/notifications', async (_req, res, next) => {
  try {
    res.json(await Notification.find().populate('user', 'name email').sort('-createdAt').limit(100));
  } catch (error) {
    next(error);
  }
});

router.get('/activity-logs', async (_req, res, next) => {
  try {
    res.json(await ActivityLog.find().populate('actor', 'name role').sort('-createdAt').limit(100));
  } catch (error) {
    next(error);
  }
});

export default router;
