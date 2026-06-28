import dotenv from 'dotenv';

dotenv.config();

const requiredSecrets = ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
const missingSecrets = requiredSecrets.filter((key) => !process.env[key]);

if (missingSecrets.length) {
  throw new Error(`Missing required environment variables: ${missingSecrets.join(', ')}`);
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 5000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  CLIENT_URLS: (process.env.CLIENT_URLS || process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/skillsphere',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL || '15m',
  REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL || '7d',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  AI_PROVIDER: process.env.AI_PROVIDER || 'gemini',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY, 
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  // SMTP / email
  SMTP_HOST:          process.env.SMTP_HOST,
  SMTP_PORT:          process.env.SMTP_PORT || '587',
  SMTP_SECURE:        process.env.SMTP_SECURE || 'false',
  SMTP_USER:          process.env.SMTP_USER,
  SMTP_PASS:          process.env.SMTP_PASS,
  EMAIL_FROM_NAME:    process.env.EMAIL_FROM_NAME    || 'SkillSphere',
  EMAIL_FROM_ADDRESS: process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER,
};