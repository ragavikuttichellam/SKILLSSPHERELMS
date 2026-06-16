import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { ROLES } from '../constants/roles.js';
import { createAccessToken, createRefreshToken } from '../utils/tokens.js';
import { env } from '../config/env.js';

const router = Router();

const refreshCookieOptions = {
  httpOnly: true,
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: env.NODE_ENV === 'production'
};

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

      const refresh = createRefreshToken(user);
      user.refreshTokens.push({ tokenId: refresh.tokenId });
      await user.save();   // pre('save') hook generates referralCode for the new user here

      res.cookie('refreshToken', refresh.token, refreshCookieOptions);
      res.status(201).json({
        user: sanitizeUser(user),
        accessToken: createAccessToken(user)
      });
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

      const refresh = createRefreshToken(user);
      user.refreshTokens.push({ tokenId: refresh.tokenId });
      await user.save();

      res.cookie('refreshToken', refresh.token, refreshCookieOptions);
      res.json({ user: sanitizeUser(user), accessToken: createAccessToken(user) });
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
      res.status(501).json({ message: 'Forgot-password email is not yet implemented' });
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
      res.status(501).json({ message: 'Reset-password is not yet implemented' });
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
    settings: user.settings,
    resume: user.resume,
    referralCode: user.referralCode,     // needed by Profile referral link
    referralCount: user.referralCount    // how many people this user has referred
  };
}

export default router;