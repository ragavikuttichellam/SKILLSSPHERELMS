import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resumeUrl: String,
  coverLetter: String,
  status: { type: String, enum: ['applied', 'shortlisted', 'rejected', 'hired', 'withdrawn'], default: 'applied' }
}, { timestamps: true });

applicationSchema.index({ job: 1, student: 1 }, { unique: true });

export const Application = mongoose.model('Application', applicationSchema);
