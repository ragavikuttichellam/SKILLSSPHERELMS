import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  // Singleton document — always use key: 'platform'
  key: { type: String, default: 'platform', unique: true },
  platformName:          { type: String, default: 'SkillSphere', trim: true, maxlength: 100 },
  supportEmail:          { type: String, default: 'support@skillsphere.local', trim: true, lowercase: true },
  moderationMode:        { type: String, enum: ['manual', 'auto'], default: 'manual' },
  registrationsEnabled:  { type: Boolean, default: true },
}, { timestamps: true });

export const Settings = mongoose.model('Settings', settingsSchema);

/**
 * Load the singleton settings document, creating it with defaults if absent.
 * Call once on startup so routes never hit a missing document.
 */
export async function loadSettings() {
  return Settings.findOneAndUpdate(
    { key: 'platform' },
    { $setOnInsert: { key: 'platform' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}