import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { authenticate } from '../middleware/auth.middleware.js';
import { Course } from '../models/Course.js';
import { Payment } from '../models/Payment.js';
import { Subscription } from '../models/Subscription.js';
import { Enrollment } from '../models/Enrollment.js';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { getCoursePaymentAmount } from '../services/payment.service.js';

const router = Router();

const razorpay = env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET
  ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID, key_secret: env.RAZORPAY_KEY_SECRET })
  : null;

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
    const order = await razorpay.orders.create({ amount, currency: 'INR', receipt: `rcpt_${Date.now()}` });
    await Payment.create({ user: req.user.id, course: course.id, amount, razorpayOrderId: order.id });
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.post('/verify', authenticate, async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto.createHmac('sha256', env.RAZORPAY_KEY_SECRET || '').update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    if (expected !== razorpay_signature) return res.status(400).json({ message: 'Invalid payment signature' });
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        status: 'paid',
        invoiceUrl: `/api/payments/${razorpay_order_id}/invoice`
      },
      { new: true }
    );
    if (payment?.course) {
      await Enrollment.findOneAndUpdate(
        { student: req.user.id, course: payment.course },
        { $setOnInsert: { student: req.user.id, course: payment.course, lastViewedAt: new Date() } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      await User.updateOne({ _id: req.user.id }, { $addToSet: { enrolledCourses: payment.course } });
    }
    res.json(payment);
  } catch (error) {
    next(error);
  }
});

router.post('/subscriptions', authenticate, async (req, res, next) => {
  try {
    const plan = req.body.plan || 'free';
    if (!Object.hasOwn(plans, plan)) return res.status(400).json({ message: 'Unknown plan' });
    const subscription = await Subscription.findOneAndUpdate(
      { user: req.user.id },
      {
        plan,
        status: 'active',
        currentPeriodEnd: plan === 'free' ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(subscription);
  } catch (error) {
    next(error);
  }
});

router.get('/history', authenticate, async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user.id }).sort('-createdAt');
    res.json(payments);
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
