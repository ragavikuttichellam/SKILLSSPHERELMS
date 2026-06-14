import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  description: String,
  imageUrls: [String],
  githubUrl: String,
  liveDemoUrl: String,
  featured: { type: Boolean, default: false }
}, { timestamps: true });

export const Project = mongoose.model('Project', projectSchema);
