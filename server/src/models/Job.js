import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: String,
  title: { type: String, required: true, index: true },
  slug: { type: String, required: true, unique: true },
  type: { type: String, enum: ['job', 'internship'], default: 'job' },
  location: String,
  remote: { type: Boolean, default: false },
  skills: [String],
  salaryRange: String,
  description: String,
  status: { type: String, enum: ['draft', 'pending', 'approved', 'rejected', 'closed'], default: 'pending' }
}, { timestamps: true });

jobSchema.pre('validate', function ensureSlug(next) {
  if (!this.slug && this.title) {
    this.slug = this.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  next();
});

export const Job = mongoose.model('Job', jobSchema);
