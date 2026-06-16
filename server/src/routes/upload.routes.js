import { Router } from 'express';
import crypto from 'crypto';
import { authenticate } from '../middleware/auth.middleware.js';
import { env } from '../config/env.js';

const router = Router();

// Allowed upload folders per role — FIX: client can no longer supply arbitrary folder paths
const ALLOWED_FOLDERS = {
  student: 'skillsphere/students',
  trainer: 'skillsphere/trainers',
  recruiter: 'skillsphere/recruiters',
  admin: 'skillsphere/admins'
};

// FIX: sanitize publicId — allow only alphanumeric, hyphens, underscores, dots
function sanitizePublicId(raw) {
  if (!raw || typeof raw !== 'string') return undefined;
  const cleaned = raw.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 200);
  return cleaned || undefined;
}

router.post('/cloudinary/signature', authenticate, (req, res) => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ message: 'Cloudinary is not configured' });
  }

  const timestamp = Math.round(Date.now() / 1000);

  // FIX: folder is derived from the authenticated user's role, not from req.body
  const folder = ALLOWED_FOLDERS[req.user.role] ?? 'skillsphere/uploads';

  // FIX: publicId is sanitized before being included in the signature
  const publicId = sanitizePublicId(req.body.publicId);

  const params = { folder, timestamp };
  if (publicId) params.public_id = publicId;

  const signatureBase = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  // Note: Cloudinary still accepts SHA-1 for signed uploads.
  // If you migrate to the v2 API, switch to HMAC-SHA256.
  const signature = crypto
    .createHash('sha1')
    .update(`${signatureBase}${env.CLOUDINARY_API_SECRET}`)
    .digest('hex');

  res.json({
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder,
    publicId,
    signature
  });
});

export default router;