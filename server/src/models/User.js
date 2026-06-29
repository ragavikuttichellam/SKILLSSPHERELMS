/**
 * User.js — Production-ready User model
 * Fixes: Added xp, level, streak, badges (referenced in Dashboard but missing from schema)
 * Fixes: Added emailVerified flow
 * Fixes: Added avatarCloudinaryId for proper Cloudinary management
 */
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

const badgeSchema = new mongoose.Schema({
  id: { type: String, required: true },       // e.g. 'first-course', 'streak-7'
  name: { type: String, required: true },
  description: String,
  icon: String,                                // emoji or icon key
  earnedAt: { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.STUDENT },

  // OAuth
  googleId: String,

  // Avatar
  avatarUrl: String,
  avatarCloudinaryId: String,               // FIX: store ID for deletion

  // Email verification
  emailVerified: { type: Boolean, default: false },
  emailVerifyTokenHash: { type: String, select: false },
  emailVerifyExpiresAt: { type: Date, select: false },

  // Profile
  bio: { type: String, maxlength: 500 },
  skills: [{ type: String, maxlength: 50 }],
  education: [{
    school: String,
    degree: String,
    field: String,
    startYear: Number,
    endYear: Number,
    _id: false
  }],
  experience: [{
    company: String,
    title: String,
    startDate: Date,
    endDate: Date,
    summary: String,
    _id: false
  }],
  socialLinks: {
    linkedin: String,
    github: String,
    twitter: String,
    website: String
  },
  portfolioLinks: [String],

  // Instructor/Company info
  company: {
    name: String,
    website: String,
    verified: { type: Boolean, default: false }
  },

  // Auth tokens
  refreshTokens: [{
    tokenId: String,
    createdAt: { type: Date, default: Date.now },
    _id: false
  }],
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },

  // Resume
  resume: resumeSchema,

  // Learning history
  recentViewedCourses: [{
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    lessonId: mongoose.Schema.Types.ObjectId,
    viewedAt: { type: Date, default: Date.now },
    _id: false
  }],

  // ─────────────────────────────────────────────────────────────
  // GAMIFICATION — FIX: these fields were referenced in Dashboard
  // but completely missing from the original schema
  // ─────────────────────────────────────────────────────────────
  xp: { type: Number, default: 0, min: 0 },
  level: { type: Number, default: 1, min: 1 },
  xpToNextLevel: { type: Number, default: 200 },
  streak: { type: Number, default: 0, min: 0 },
  longestStreak: { type: Number, default: 0, min: 0 },
  lastActiveDate: { type: Date },
  badges: [badgeSchema],

  // Settings
  settings: {
    emailAnnouncements: { type: Boolean, default: true },
    jobAlerts: { type: Boolean, default: true },
    darkMode: { type: Boolean, default: true },
    courseReminders: { type: Boolean, default: true }
  },

  // Jobs
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],

  // Referral
  referralCode: { type: String, unique: true, sparse: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  referralCount: { type: Number, default: 0 },

  // Account status
  isActive: { type: Boolean, default: true },
  bannedAt: Date,
  banReason: String

}, { timestamps: true });

// ── Indexes ───────────────────────────────────────────────────────────────────
userSchema.index({ xp: -1 });              // leaderboard
userSchema.index({ role: 1, isActive: 1 }); // admin user list
userSchema.index({ googleId: 1 }, { sparse: true });

// ── Pre-save hooks ─────────────────────────────────────────────────────────────
userSchema.pre('save', async function generateReferralCode() {
  if (this.referralCode) return;
  const prefix = this.name.replace(/\s+/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X');
  this.referralCode = `${prefix}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
});

// ── Methods ───────────────────────────────────────────────────────────────────
userSchema.methods.setPassword = async function (password) {
  this.passwordHash = await bcrypt.hash(password, 12);
};

userSchema.methods.verifyPassword = async function (password) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(password.trim(), this.passwordHash);
};

/**
 * Award XP and level up if threshold crossed.
 * Call after any learning activity.
 */
userSchema.methods.awardXP = async function (amount) {
  this.xp += amount;
  while (this.xp >= this.xpToNextLevel) {
    this.xp -= this.xpToNextLevel;
    this.level += 1;
    this.xpToNextLevel = Math.round(this.xpToNextLevel * 1.4); // scaling difficulty
  }
  await this.save();
};

/**
 * Update daily streak. Call once per day per active user.
 */
userSchema.methods.updateStreak = async function () {
  const now = new Date();
  const last = this.lastActiveDate;
  
  if (!last) {
    this.streak = 1;
  } else {
    const daysDiff = Math.floor((now - last) / (1000 * 60 * 60 * 24));
    if (daysDiff === 1) {
      this.streak += 1;
    } else if (daysDiff > 1) {
      this.streak = 1; // reset streak
    }
    // daysDiff === 0 → same day, no change
  }

  if (this.streak > this.longestStreak) {
    this.longestStreak = this.streak;
  }
  this.lastActiveDate = now;
  await this.save();
};

/**
 * Award a badge if not already earned.
 */
userSchema.methods.awardBadge = async function (badge) {
  const already = this.badges.some(b => b.id === badge.id);
  if (!already) {
    this.badges.push(badge);
    await this.save();
  }
};

export const User = mongoose.model('User', userSchema);