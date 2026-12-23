import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as c from '../controllers/wallet.controller.js';
import { withdrawSchema, pageQuery } from '../validators/wallet.validators.js';
import { withdrawLimiter } from '../middleware/rateLimit.js';

const r = Router();
r.use(requireAuth);
r.get('/', c.get);
r.get('/transactions', validate({ query: pageQuery }), c.transactions);
r.get('/withdrawals', validate({ query: pageQuery }), c.withdrawals);
r.post('/withdrawals', withdrawLimiter, validate({ body: withdrawSchema }), c.withdraw);
r.get('/withdrawals/:id', c.status);
r.post('/withdrawals/:id/cancel', c.cancel);

export default r;