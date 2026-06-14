import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  body: String,
  type: { type: String, enum: ['system', 'course', 'job', 'payment', 'approval'], default: 'system' },
  readAt: Date
}, { timestamps: true });

export const Notification = mongoose.model('Notification', notificationSchema);
