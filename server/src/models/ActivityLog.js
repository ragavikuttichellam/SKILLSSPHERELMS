import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  entityType: String,
  entityId: String,
  metadata: mongoose.Schema.Types.Mixed
}, { timestamps: true });

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
