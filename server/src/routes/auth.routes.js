import { Router } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { ROLES } from '../constants/roles.js';
import { createAccessToken, createRefreshToken } from '../utils/tokens.js';
import { env } from '../config/env.js';
import { sendPasswordResetEmail } from '../services/email.service.js';

const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

const router = Router();

const refreshCookieOptions = {
  httpOnly: true,
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: env.NODE_ENV === 'production'
};

function signInResponse(res, user, status = 200) {
  const refresh = createRefreshToken(user);
  user.refreshTokens.push({ tokenId: refresh.tokenId });
  return user.save().then(() => {
    res.cookie('refreshToken', refresh.token, refreshCookieOptions);
    res.status(status).json({
      user: sanitizeUser(user),
      accessToken: createAccessToken(user)
    });
  });
}

// ── Register ──────────────────────────────────────────────────────────────────

router.post('/register',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('name').trim().notEmpty(),
  body('referralCode').optional().trim().toUpperCase(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

      const { name, password, referralCode } = req.body;
      const email = req.body.email?.toLowerCase().trim();

      const existing = await User.findOne({ email }).select('_id');
      if (existing) return res.status(409).json({ message: 'Email already registered' });

      const user = new User({ name, email, role: ROLES.STUDENT });
      await user.setPassword(password);

      // Link referrer if a valid ref code was supplied.
      if (referralCode) {
        const referrer = await User.findOne({ referralCode }).select('_id referralCount');
        if (referrer) {
          user.referredBy = referrer._id;
          // Increment referrer's count in the same save cycle using $inc — avoids race condition.
          // We do this separately because user.save() below is for the NEW user.
          await User.updateOne({ _id: referrer._id }, { $inc: { referralCount: 1 } });
        }
        // Silent fail if the code doesn't match — don't block registration over a bad ref code.
      }

      await signInResponse(res, user, 201);
    } catch (error) {
      next(error);
    }
  }
);

// ── Login ─────────────────────────────────────────────────────────────────────

router.post('/login',
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

      const { password } = req.body;
      const email = req.body.email?.toLowerCase().trim();

      const user = await User.findOne({ email })
        .select('+passwordHash name email role avatarUrl refreshTokens referralCode referralCount');

      const valid = user ? await user.verifyPassword(password) : false;
      if (!user || !valid) return res.status(401).json({ message: 'Invalid credentials' });

      await signInResponse(res, user);
    } catch (error) {
      next(error);
    }
  }
);

router.post('/google',
  body('credential').isString().notEmpty(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
      if (!googleClient) return res.status(503).json({ message: 'Google login is not configured' });

      let ticket;
      try {
        ticket = await googleClient.verifyIdToken({
          idToken: req.body.credential,
          audience: env.GOOGLE_CLIENT_ID,
        });
      } catch {
        return res.status(401).json({ message: 'Invalid Google credential' });
      }

      const profile = ticket.getPayload();
      if (!profile || !profile.email_verified) {
        return res.status(401).json({ message: 'Google credential verification failed' });
      }

      const email = profile.email.toLowerCase().trim();
      let user = await User.findOne({ email }).select('+passwordHash name email role avatarUrl refreshTokens referralCode referralCount googleId');
      if (!user) {
        user = new User({
          name: profile.name || email.split('@')[0],
          email,
          role: ROLES.STUDENT,
          googleId: profile.sub,
          avatarUrl: profile.picture
        });
      } else {
        user.googleId = user.googleId || profile.sub;
        user.avatarUrl = user.avatarUrl || profile.picture;
      }

      await signInResponse(res, user, user.isNew ? 201 : 200);
    } catch (error) {
      next(error);
    }
  }
);

// ── Forgot password ───────────────────────────────────────────────────────────

router.post('/forgot-password',
  body('email').isEmail().normalizeEmail(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

      const email = req.body.email?.toLowerCase().trim();
      const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpiresAt');
      const resetToken = crypto.randomBytes(32).toString('hex');

      if (user) {
        user.passwordResetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.passwordResetExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
        await user.save();
      }

      if (user) {
        await sendPasswordResetEmail(email, resetToken);
      }

      // Always respond with the same message — don't leak whether the address exists.
      // In dev, also log the token since SMTP may not be configured.
      if (user && env.NODE_ENV !== 'production' && env.CLIENT_URL?.startsWith('http://localhost')) {
        console.debug(`[auth] localhost password reset token for ${email}: ${resetToken}`);
      }

      res.json({ message: 'If that email is registered, a password reset link has been sent.' });
    } catch (error) {
      next(error);
    }
  }
);

// ── Reset password ────────────────────────────────────────────────────────────

router.post('/reset-password',
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
      const tokenHash = crypto.createHash('sha256').update(req.body.token).digest('hex');
      const user = await User.findOne({
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() }
      }).select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt refreshTokens');

      if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' });

      await user.setPassword(req.body.password);
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpiresAt = undefined;
      user.refreshTokens = [];
      await user.save();
      res.json({ message: 'Password reset successfully' });
    } catch (error) {
      next(error);
    }
  }
);

// ── Verify email ──────────────────────────────────────────────────────────────

router.post('/verify-email',
  body('token').notEmpty(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
      res.status(501).json({ message: 'Email verification is not yet implemented' });
    } catch (error) {
      next(error);
    }
  }
);

// ── Refresh ───────────────────────────────────────────────────────────────────

router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token required' });

    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
    const user = await User.findOne({ _id: payload.sub, 'refreshTokens.tokenId': payload.tid });
    if (!user) return res.status(401).json({ message: 'Refresh token revoked' });

    const newRefresh = createRefreshToken(user);
    user.refreshTokens = user.refreshTokens.filter((t) => t.tokenId !== payload.tid);
    user.refreshTokens.push({ tokenId: newRefresh.tokenId });
    await user.save();

    res.cookie('refreshToken', newRefresh.token, refreshCookieOptions);
    res.json({ accessToken: createAccessToken(user), user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
});

// ── Logout ────────────────────────────────────────────────────────────────────

router.post('/logout', async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
        await User.updateOne(
          { _id: payload.sub },
          { $pull: { refreshTokens: { tokenId: payload.tid } } }
        );
      } catch {
        // Invalid/expired cookie — still clear it below
      }
    }
    res.clearCookie('refreshToken', refreshCookieOptions);
    res.json({ message: 'Logged out' });
  } catch (error) {
    next(error);
  }
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    company: user.company,
    skills: user.skills,
    education: user.education,
    experience: user.experience,
    socialLinks: user.socialLinks,
    portfolioLinks: user.portfolioLinks,
    settings: user.settings,
    resume: user.resume,
    enrolledCourses: user.enrolledCourses,
    savedJobs: user.savedJobs,
    // Gamification — needed by Dashboard and Badges pages
    xp: user.xp ?? 0,
    level: user.level ?? 1,
    streak: user.streak ?? 0,
    xpToNext: 200,
    badges: user.badges ?? [],
    // Referral — needed by Profile/Refer page
    referralCode: user.referralCode,
    referralCount: user.referralCount ?? 0,
  };
}

export default router;
