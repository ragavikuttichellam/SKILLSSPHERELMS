import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  pdfUrl: String,
  zipUrl: String,
  githubUrl: String,
  feedback: String,
  score: Number,
  status: { type: String, enum: ['submitted', 'reviewed', 'revision_requested'], default: 'submitted' }
}, { timestamps: true });

export const Assignment = mongoose.model('Assignment', assignmentSchema);
