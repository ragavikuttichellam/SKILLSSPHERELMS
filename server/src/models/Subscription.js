import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  razorpaySubscriptionId: String,
  status: { type: String, enum: ['active', 'trialing', 'past_due', 'cancelled'], default: 'active' },
  currentPeriodEnd: Date
}, { timestamps: true });

export const Subscription = mongoose.model('Subscription', subscriptionSchema);
