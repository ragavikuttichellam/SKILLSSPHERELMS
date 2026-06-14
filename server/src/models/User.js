import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../constants/roles.js';

const resumeSchema = new mongoose.Schema({
  fileName: String,
  url: String,
  cloudinaryId: String,
  parsedText: String,
  score: Number,
  aiFeedback: String
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.STUDENT },
  googleId: String,
  avatarUrl: String,
  skills: [String],
  education: [{
    school: String,
    degree: String,
    field: String,
    startYear: Number,
    endYear: Number
  }],
  experience: [{
    company: String,
    title: String,
    startDate: Date,
    endDate: Date,
    summary: String
  }],
  socialLinks: {
    linkedin: String,
    github: String,
    twitter: String
  },
  portfolioLinks: [String],
  company: {
    name: String,
    website: String,
    verified: { type: Boolean, default: false }
  },
  refreshTokens: [{
    tokenId: String,
    createdAt: { type: Date, default: Date.now }
  }],
  resume: resumeSchema,
  recentViewedCourses: [{
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    lessonId: mongoose.Schema.Types.ObjectId,
    viewedAt: { type: Date, default: Date.now }
  }],
  settings: {
    emailAnnouncements: { type: Boolean, default: true },
    jobAlerts: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: true }
  },
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.methods.setPassword = async function setPassword(password) {
  this.passwordHash = await bcrypt.hash(password, 12);
};

userSchema.methods.verifyPassword = function verifyPassword(password) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(password, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
