import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

function authenticationError(message) {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentication required' });

    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);

    // Attach lean token payload — no DB round-trip on every request.
    // Use requireFullUser() in routes that need profile fields.
    req.user = { id: payload.sub, role: payload.role, email: payload.email };
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') return next(authenticationError('Access token expired'));
    if (error.name === 'JsonWebTokenError') return next(authenticationError('Invalid token'));
    next(error);
  }
}

// Call in routes that genuinely need the full user document (profile edits, etc.)
export async function requireFullUser(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash -refreshTokens');
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}