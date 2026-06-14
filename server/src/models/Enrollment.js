import mongoose from 'mongoose';

const enrollmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId }],
  progressPercent: { type: Number, default: 0 },
  certificateUrl: String,
  lastLessonId: { type: mongoose.Schema.Types.ObjectId },
  lastViewedAt: { type: Date, default: Date.now },
  quizAttempts: [{
    quizId: mongoose.Schema.Types.ObjectId,
    score: Number,
    submittedAt: Date
  }]
}, { timestamps: true });

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export const Enrollment = mongoose.model('Enrollment', enrollmentSchema);
