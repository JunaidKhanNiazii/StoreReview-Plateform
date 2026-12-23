import rateLimit from 'express-rate-limit';


const make = (windowMs, max, code = 'RATE_LIMITED') =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({ success: false, code, message: 'Too many requests. Please try again later.' }),
  });

export const apiLimiter = make(15 * 60 * 1000, 600);
export const authLimiter = make(15 * 60 * 1000, 20, 'AUTH_RATE_LIMITED'); // login/register
export const strictLimiter = make(60 * 60 * 1000, 10);                    // forgot password, resend email
export const withdrawLimiter = make(60 * 60 * 1000, 5, 'WITHDRAW_RATE_LIMITED');
export const uploadLimiter = make(60 * 60 * 1000, 30, 'UPLOAD_RATE_LIMITED');