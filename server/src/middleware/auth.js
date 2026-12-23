import { User, AdminSession } from '../models/index.js';
import { verifyAccess } from '../utils/tokens.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const TOUCH_MS = 5 * 60 * 1000;

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw ApiError.unauthorized('Login required', 'NO_TOKEN');

  let payload;
  try {
    payload = verifyAccess(token);
  } catch {
    throw ApiError.unauthorized('Session expired', 'TOKEN_EXPIRED');
  }

  // Purane token (bina sid) ab qabool nahi
  if (!payload.sid) throw ApiError.unauthorized('Please login again', 'SESSION_REVOKED');

  const [user, session] = await Promise.all([
    User.findById(payload.sub),
    AdminSession.findById(payload.sid),
  ]);
  if (!user) throw ApiError.unauthorized('User not found', 'NO_USER');
  if (user.status === 'blocked') {
    throw ApiError.forbidden('Your account has been suspended. Contact support.', 'ACCOUNT_BLOCKED');
  }
  if (!session || session.revoked || session.expiresAt < new Date() || String(session.user) !== String(user._id)) {
    throw ApiError.unauthorized('You have been logged out. Please login again.', 'SESSION_REVOKED');
  }

  if (Date.now() - new Date(session.lastActiveAt).getTime() > TOUCH_MS) {
    AdminSession.updateOne({ _id: session._id }, { lastActiveAt: new Date() }).catch(() => {});
  }

  req.sessionId = String(session._id);
  req.user = user;
  next();
});

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have access', 'FORBIDDEN'));
  }
  next();
};

export const requireVerified = (req, _res, next) => {
  if (!req.user.emailVerified) {
    return next(ApiError.forbidden('Please verify your email first', 'EMAIL_NOT_VERIFIED'));
  }
  next();
};