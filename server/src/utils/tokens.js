import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';

export const signAccess = (user, sessionId) =>
  jwt.sign(
    { sub: String(user._id), role: user.role, ...(sessionId ? { sid: String(sessionId) } : {}) },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES }
  );

export const signRefresh = (userId, sessionId) =>
  jwt.sign({ sub: String(userId), sid: String(sessionId) }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES,
  });

export const verifyAccess = (t) => jwt.verify(t, env.JWT_ACCESS_SECRET);
export const verifyRefresh = (t) => jwt.verify(t, env.JWT_REFRESH_SECRET);

export const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');
export const randomToken = () => crypto.randomBytes(32).toString('hex');
export const sixDigitCode = () => String(crypto.randomInt(100000, 1000000));