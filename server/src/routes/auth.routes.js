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


router.post('/register',
  body('email').isEmail(),
  body('password').isLength({ min: 8 }),
  body('name').notEmpty(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
      const { name, password } = req.body;
     const email = req.body.email?.toLowerCase().trim();

      const existing = await User.findOne({ email }).select('_id');
      if (existing) return res.status(409).json({ message: 'Email already registered' });
      const user = new User({ name, email, role: ROLES.STUDENT });
      await user.setPassword(password);
      const refresh = createRefreshToken(user);
      user.refreshTokens.push({ tokenId: refresh.tokenId });
      await user.save();
      res.cookie('refreshToken', refresh.token, refreshCookieOptions);
      res.status(201).json({ user: sanitizeUser(user), accessToken: createAccessToken(user) });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/login', async (req, res, next) => {
  try {
    const { password } = req.body;
    const email = req.body.email?.toLowerCase().trim();

    console.log('EMAIL:', email);

    const user = await User.findOne({ email })
      .select('+passwordHash name email role avatarUrl refreshTokens');

    console.log('USER FOUND:', !!user);

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

   

    const valid = await user.verifyPassword(password);

    console.log('PASSWORD VALID:', valid);

    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const refresh = createRefreshToken(user);
    user.refreshTokens.push({ tokenId: refresh.tokenId });
    await user.save();

    res.cookie('refreshToken', refresh.token, refreshCookieOptions);

    res.json({
      user: sanitizeUser(user),
      accessToken: createAccessToken(user)
    });

  } catch (error) {
    next(error);
  }
});

router.post('/forgot-password',
  body('email').isEmail(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
      res.json({ message: 'If the account exists, a reset link has been sent' });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/reset-password',
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
      res.json({ message: 'Password reset flow is ready for provider integration' });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/verify-email',
  body('token').notEmpty(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });
      res.json({ message: 'Email verification flow is ready for provider integration' });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token required' });
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
    const user = await User.findOne({ _id: payload.sub, 'refreshTokens.tokenId': payload.tid });
    if (!user) return res.status(401).json({ message: 'Refresh token revoked' });
    res.json({ accessToken: createAccessToken(user), user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const payload = jwt.verify(token, env.JWT_REFRESH_SECRET);
      await User.updateOne(
        { _id: payload.sub },
        { $pull: { refreshTokens: { tokenId: payload.tid } } }
      );
    }
    res.clearCookie('refreshToken', refreshCookieOptions);
    res.json({ message: 'Logged out' });
  } catch (error) {
    next(error);
  }
});

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    company: user.company,
    settings: user.settings,
    resume: user.resume
  };
}

export default router;
