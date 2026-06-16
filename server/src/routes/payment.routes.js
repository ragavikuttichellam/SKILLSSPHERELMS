import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { body, validationResult } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { Course } from '../models/Course.js';
import { Payment } from '../models/Payment.js';
import { Subscription } from '../models/Subscription.js';
import { Enrollment } from '../models/Enrollment.js';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { getCoursePaymentAmount } from '../services/payment.service.js';
import { ROLES } from '../constants/roles.js';

const router = Router();

const razorpay = env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET
  ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET })
  : null;

const PAID_PLANS = ['pro', 'enterprise'];

const plans = {
  free: 0,
  pro: 49900,
  enterprise: 199900
};

router.post('/orders', authenticate, async (req, res, next) => {
  try {
    if (!razorpay) return res.status(503).json({ message: 'Razorpay is not configured' });

    const course = await Course.findById(req.body.courseId).select('price premium title');
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const amount = getCoursePaymentAmount(course);
    if (!amount) return res.status(400).json({ message: 'Course does not require payment' });

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`
    });

    await Payment.create({
      user: req.user.id,
      course: course.id,
      amount,
      razorpayOrderId: order.id
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.post('/verify', authenticate, async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing required payment fields' });
    }

    const expected = crypto
      .createHmac('sha256', env.RAZORPAY_KEY_SECRET || '')
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    // FIX: added user: req.user.id to the query — prevents one user verifying another's payment
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id, user: req.user.id },
      {
        razorpayPaymentId: razorpay_payment_id,
        status: 'paid',
        invoiceUrl: `/api/payments/${razorpay_order_id}/invoice`
      },
      { new: true }
    );

    // FIX: return 404 instead of silently returning null
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    if (payment.course) {
      await Enrollment.findOneAndUpdate(
        { student: req.user.id, course: payment.course },
        { $setOnInsert: { student: req.user.id, course: payment.course, lastViewedAt: new Date() } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      await User.updateOne(
        { _id: req.user.id },
        { $addToSet: { enrolledCourses: payment.course } }
      );
    }

    res.json(payment);
  } catch (error) {
    next(error);
  }
});

// FIX: paid plan upgrades now require a verified Razorpay payment
// Free downgrades are allowed directly; pro/enterprise require a paid order
router.post('/subscriptions', authenticate,
  body('plan').isIn(Object.keys(plans)).withMessage('Unknown plan'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

      const plan = req.body.plan;

      if (PAID_PLANS.includes(plan)) {
        // Verify a successful payment exists for this plan amount
        const expectedAmount = plans[plan];
        const validPayment = await Payment.findOne({
          user: req.user.id,
          amount: expectedAmount,
          status: 'paid'
        });
        if (!validPayment) {
          return res.status(402).json({ message: 'A completed payment is required to activate this plan' });
        }
      }

      const subscription = await Subscription.findOneAndUpdate(
        { user: req.user.id },
        {
          plan,
          status: 'active',
          currentPeriodEnd: plan === 'free'
            ? null
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      res.status(201).json(subscription);
    } catch (error) {
      next(error);
    }
  }
);

// FIX: added limit + page pagination to prevent unbounded query
router.get('/history', authenticate, async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const skip = (page - 1) * limit;

    const [payments, total] = await Promise.all([
      Payment.find({ user: req.user.id }).sort('-createdAt').skip(skip).limit(limit),
      Payment.countDocuments({ user: req.user.id })
    ]);

    res.json({ payments, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/invoice', authenticate, async (req, res, next) => {
  try {
    const payment = await Payment.findOne({
      $or: [{ _id: req.params.id }, { razorpayOrderId: req.params.id }],
      user: req.user.id
    }).populate('course', 'title');

    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    res.json({
      invoiceUrl: payment.invoiceUrl || `/api/payments/${payment.id}/invoice`,
      payment,
      invoice: {
        invoiceNumber: `INV-${payment.id.slice(-6).toUpperCase()}`,
        issuedAt: payment.createdAt,
        amount: payment.amount,
        currency: payment.currency,
        courseTitle: payment.course?.title || null,
        status: payment.status
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;