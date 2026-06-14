import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  videoUrl: String,
  summary: String,
  pdfUrl: String,
  durationMinutes: Number,
  order: Number
}, { timestamps: true });

const quizQuestionSchema = new mongoose.Schema({
  prompt: String,
  options: [String],
  correctOptionIndex: Number,
  points: { type: Number, default: 1 }
}, { _id: false });

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, index: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  thumbnailUrl: String,
  category: String,
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  price: { type: Number, default: 0 },
  premium: { type: Boolean, default: false },
  lessons: [lessonSchema],
  quizzes: [{
    title: String,
    timerSeconds: Number,
    questions: [quizQuestionSchema]
  }],
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    headline: String,
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }],
  ratingAverage: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  published: { type: Boolean, default: false }
}, { timestamps: true });

export const Course = mongoose.model('Course', courseSchema);
