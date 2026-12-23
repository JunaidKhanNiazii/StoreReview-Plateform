import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter, strictLimiter } from '../middleware/rateLimit.js';
import * as c from '../controllers/auth.controller.js';
import {
  registerSchema, loginSchema, emailOnlySchema, verifyEmailSchema, resetPasswordSchema, refreshSchema,
} from '../validators/auth.validators.js';

const r = Router();

r.post('/register', authLimiter, validate({ body: registerSchema }), c.register);
r.post('/login', authLimiter, validate({ body: loginSchema }), c.login);
r.post('/refresh', validate({ body: refreshSchema }), c.refresh);
r.post('/logout', c.logout);
r.get('/me', requireAuth, c.me);

// Email verify Profile se (login ke baad)
r.post('/send-verification', requireAuth, strictLimiter, c.sendVerification);
r.post('/verify-email', requireAuth, validate({ body: verifyEmailSchema }), c.verifyEmail);

r.post('/forgot-password', strictLimiter, validate({ body: emailOnlySchema }), c.forgotPassword);
r.post('/reset-password', strictLimiter, validate({ body: resetPasswordSchema }), c.resetPassword);

export default r;