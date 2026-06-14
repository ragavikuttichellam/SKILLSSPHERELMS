import { Router } from 'express';
import crypto from 'crypto';
import { authenticate } from '../middleware/auth.middleware.js';
import { env } from '../config/env.js';

const router = Router();

router.post('/cloudinary/signature', authenticate, (req, res) => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ message: 'Cloudinary is not configured' });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = req.body.folder || `skillsphere/${req.user.role}`;
  const publicId = req.body.publicId;
  const params = { folder, timestamp };
  if (publicId) params.public_id = publicId;

  const signatureBase = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  const signature = crypto.createHash('sha1').update(`${signatureBase}${env.CLOUDINARY_API_SECRET}`).digest('hex');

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
