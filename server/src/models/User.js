import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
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
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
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
  isActive: { type: Boolean, default: true },

  // Referral system
  referralCode: {
    type: String,
    unique: true,
    sparse: true   // allows null without unique index collision
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  referralCount: { type: Number, default: 0 }

}, { timestamps: true });

// Auto-generate a unique referral code before first save if not set.
// Format: first 3 letters of name (uppercased) + 6 random hex chars → e.g. "RAM4F9C12A"
userSchema.pre('save', async function generateReferralCode() {
  if (this.referralCode) return;   // already has one — skip
  const prefix = this.name.replace(/\s+/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X');
  this.referralCode = `${prefix}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
});

userSchema.methods.setPassword = async function setPassword(password) {
  this.passwordHash = await bcrypt.hash(password, 12);
};
userSchema.methods.verifyPassword = async function(password) {
  if (!this.passwordHash) return false;
  return await bcrypt.compare(password.trim(), this.passwordHash);
};
export const User = mongoose.model('User', userSchema);
