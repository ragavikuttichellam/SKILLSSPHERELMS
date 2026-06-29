/**
 * Course.js — Production-ready Course model
 * Fixes: Added Module layer between Course and Lessons
 * Fixes: Added proper indexes
 * Fixes: Added enrollment count, totalDuration computed field
 * Fixes: Added tags for better search
 */
import mongoose from 'mongoose';
import slugify from 'slugify';

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  videoUrl: String,
  videoCloudinaryId: String,
  videoDurationSeconds: { type: Number, default: 0 },
  summary: { type: String, maxlength: 2000 },
  pdfUrl: String,
  pdfCloudinaryId: String,
  resources: [{
    name: String,
    url: String,
    type: { type: String, enum: ['pdf', 'link', 'github', 'zip', 'other'] },
    _id: false
  }],
  order: { type: Number, default: 0 },
  isPreview: { type: Boolean, default: false },   // free preview lesson
  transcript: String
}, { timestamps: true });

// Module groups lessons logically (e.g. "Module 1: JavaScript Fundamentals")
const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  description: { type: String, maxlength: 1000 },
  order: { type: Number, default: 0 },
  lessons: [lessonSchema]
}, { timestamps: true });

const quizQuestionSchema = new mongoose.Schema({
  prompt: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctOptionIndex: { type: Number, required: true },
  explanation: String,   // shown after answer
  points: { type: Number, default: 1 }
}, { _id: false });

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  moduleId: mongoose.Schema.Types.ObjectId,   // optional: attach to a module
  timerSeconds: { type: Number, default: 0 }, // 0 = no timer
  passingScore: { type: Number, default: 70 },
  questions: [quizQuestionSchema]
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  headline: { type: String, maxlength: 150 },
  comment: { type: String, maxlength: 2000 },
  helpful: { type: Number, default: 0 }   // upvotes on review
}, { timestamps: true });

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true },
  description: { type: String, maxlength: 5000 },
  shortDescription: { type: String, maxlength: 300 }, // for cards
  thumbnailUrl: String,
  thumbnailCloudinaryId: String,
  previewVideoUrl: String,                           // course intro video

  category: { type: String, index: true },
  subCategory: String,
  tags: [String],
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner', index: true },
  language: { type: String, default: 'English' },

  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Pricing
  price: { type: Number, default: 0, min: 0 },
  originalPrice: { type: Number, default: 0 },  // for showing discount
  premium: { type: Boolean, default: false, index: true },

  // Curriculum — FIX: Module → Lessons hierarchy
  modules: [moduleSchema],

  // Legacy flat lessons support (deprecated — migrate to modules)
  lessons: [lessonSchema],

  // Quizzes
  quizzes: [quizSchema],

  // Requirements & outcomes
  requirements: [String],   // "Basic JavaScript knowledge"
  outcomes: [String],        // "Build full-stack apps"

  // Reviews & rating
  reviews: [reviewSchema],
  ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },

  // Stats (denormalized for performance)
  enrollmentCount: { type: Number, default: 0 },
  totalDurationSeconds: { type: Number, default: 0 },  // computed on save
  lessonCount: { type: Number, default: 0 },

  // Status
  published: { type: Boolean, default: false, index: true },
  publishedAt: Date,
  featured: { type: Boolean, default: false },

  // Certificate
  hasCertificate: { type: Boolean, default: true }

}, { timestamps: true });

// ── Indexes ───────────────────────────────────────────────────────────────────
courseSchema.index({ category: 1, level: 1, published: 1 });
courseSchema.index({ trainer: 1 });
courseSchema.index({ featured: 1, published: 1 });
courseSchema.index({ ratingAverage: -1, enrollmentCount: -1 });
// Full-text search
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });

// ── Pre-save: auto-compute stats ───────────────────────────────────────────────
courseSchema.pre('save', function computeStats() {
  // Count lessons and total duration across modules
  let totalSecs = 0;
  let lessonCount = 0;

  const countInLessons = (lessons) => {
    lessons.forEach(l => {
      lessonCount++;
      totalSecs += l.videoDurationSeconds || 0;
    });
  };

  this.modules?.forEach(m => countInLessons(m.lessons || []));
  this.lessons?.forEach(l => { lessonCount++; totalSecs += l.videoDurationSeconds || 0; });

  this.totalDurationSeconds = totalSecs;
  this.lessonCount = lessonCount;

  if (this.published && !this.publishedAt) {
    this.publishedAt = new Date();
  }
});

// ── Virtual: durationFormatted ─────────────────────────────────────────────────
courseSchema.virtual('durationFormatted').get(function () {
  const h = Math.floor(this.totalDurationSeconds / 3600);
  const m = Math.floor((this.totalDurationSeconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
});

// ── Method: recalculate rating ─────────────────────────────────────────────────
courseSchema.methods.recalculateRating = function () {
  if (!this.reviews.length) {
    this.ratingAverage = 0;
    this.ratingCount = 0;
    return;
  }
  const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
  this.ratingAverage = Math.round((sum / this.reviews.length) * 10) / 10;
  this.ratingCount = this.reviews.length;
};

// ── Static: auto-generate slug ─────────────────────────────────────────────────
courseSchema.statics.generateSlug = function (title) {
  return slugify(title, { lower: true, strict: true });
};

export const Course = mongoose.model('Course', courseSchema);