import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

function createTransport() {
  if (!env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: parseInt(env.SMTP_PORT || '587', 10),
    secure: env.SMTP_SECURE === 'true',
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

const transport = createTransport();

function canLogLocalResetLink() {
  return env.NODE_ENV !== 'production' && env.CLIENT_URL?.startsWith('http://localhost');
}

export async function sendPasswordResetEmail(toEmail, resetToken) {
  const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;

  if (!transport) {
    if (canLogLocalResetLink()) {
      console.info('[email] Localhost password reset link (SMTP not configured):', resetUrl);
    }
    return;
  }

  await transport.sendMail({
    from: `"${env.EMAIL_FROM_NAME || 'SkillSphere'}" <${env.EMAIL_FROM_ADDRESS || env.SMTP_USER}>`,
    to: toEmail,
    subject: 'Reset your SkillSphere password',
    text: `You requested a password reset.\n\nClick the link below to set a new password (valid for 30 minutes):\n${resetUrl}\n\nIf you did not request this, ignore this email — your password will not change.`,
    html: `
      <p>You requested a password reset.</p>
      <p><a href="${resetUrl}" style="background:#6366f1;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block">Reset password</a></p>
      <p>This link expires in 30 minutes.</p>
      <p style="color:#888;font-size:12px">If you did not request this, ignore this email.</p>
    `,
  });
}
