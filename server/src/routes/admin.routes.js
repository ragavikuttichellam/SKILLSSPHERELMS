import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { Course } from '../models/Course.js';
import { Job } from '../models/Job.js';
import { Payment } from '../models/Payment.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Application } from '../models/Application.js';
import { Notification } from '../models/Notification.js';
import { Certificate } from '../models/Certificate.js';
import { Subscription } from '../models/Subscription.js';
import { Settings } from '../models/Settings.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN));

// Shared pagination helper — defaults to page 1, 20 per page, max 100.
function paginate(query) {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(100, parseInt(query.limit) || 20);
  return { skip: (page - 1) * limit, limit, page };
}

router.get('/analytics', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate)   dateFilter.$lte = new Date(endDate);
    const createdAtFilter = Object.keys(dateFilter).length ? { createdAt: dateFilter } : {};

    const [users, courses, jobs, applications, revenue, recentPayments, unreadNotifications] = await Promise.all([
      User.countDocuments({ isActive: true }),          // active users only
      Course.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(createdAtFilter),
      Payment.aggregate([
        { $match: { status: 'paid', ...createdAtFilter } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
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

router.get('/users', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      User.find().select('-passwordHash -refreshTokens').sort('-createdAt').skip(skip).limit(limit),
      User.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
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
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true })
      .select('-passwordHash -refreshTokens');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.get('/instructors', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      User.find({ role: ROLES.TRAINER }).select('-passwordHash -refreshTokens').sort('-createdAt').skip(skip).limit(limit),
      User.countDocuments({ role: ROLES.TRAINER })
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

router.get('/jobs', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      Job.find().populate('recruiter', 'name email company').sort('-createdAt').skip(skip).limit(limit),
      Job.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

router.patch('/jobs/:id/moderate', async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    next(error);
  }
});

router.get('/courses', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      Course.find().populate('trainer', 'name').sort('-createdAt').skip(skip).limit(limit),
      Course.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

router.patch('/courses/:id', async (req, res, next) => {
  try {
    const ALLOWED_COURSE_FIELDS = ['title', 'description', 'price', 'status', 'category', 'level', 'published', 'thumbnailUrl'];
    const updates = {};
    ALLOWED_COURSE_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const course = await Course.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('trainer', 'name');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error) {
    next(error);
  }
});

router.get('/applications', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      Application.find()
        .populate('job', 'title companyName slug')
        .populate('student', 'name email')
        .sort('-createdAt')
        .skip(skip)
        .limit(limit),
      Application.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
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

router.get('/certificates', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      Certificate.find()
        .populate('user', 'name email')
        .populate('course', 'title slug')
        .sort('-issuedAt')
        .skip(skip)
        .limit(limit),
      Certificate.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

router.get('/payments', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      Payment.find().populate('user course', 'name title').sort('-createdAt').skip(skip).limit(limit),
      Payment.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

router.get('/billing', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [payments, subscriptions, paymentTotal, subTotal] = await Promise.all([
      Payment.find().populate('user course', 'name title').sort('-createdAt').skip(skip).limit(limit),
      Subscription.find().populate('user', 'name email').sort('-createdAt').skip(skip).limit(limit),
      Payment.countDocuments(),
      Subscription.countDocuments()
    ]);
    res.json({
      payments, subscriptions,
      pagination: { page, pages: Math.ceil(Math.max(paymentTotal, subTotal) / limit) }
    });
  } catch (error) {
    next(error);
  }
});

const settingsValidation = [
  body('platformName').optional().trim().isLength({ min: 1, max: 100 }),
  body('supportEmail').optional().isEmail().normalizeEmail(),
  body('moderationMode').optional().isIn(['manual', 'auto']),
  body('registrationsEnabled').optional().isBoolean(),
];

router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await Settings.findOneAndUpdate(
      { key: 'platform' },
      { $setOnInsert: { key: 'platform' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

router.patch('/settings', settingsValidation, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

    const allowed = ['platformName', 'supportEmail', 'moderationMode', 'registrationsEnabled'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const settings = await Settings.findOneAndUpdate(
      { key: 'platform' },
      { $set: updates },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

router.get('/notifications', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      Notification.find().populate('user', 'name email').sort('-createdAt').skip(skip).limit(limit),
      Notification.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

router.get('/activity-logs', async (req, res, next) => {
  try {
    const { skip, limit, page } = paginate(req.query);
    const [data, total] = await Promise.all([
      ActivityLog.find().populate('actor', 'name role').sort('-createdAt').skip(skip).limit(limit),
      ActivityLog.countDocuments()
    ]);
    res.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

export default router;