import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as c from '../controllers/payment.controller.js';
import { accountSchema } from '../validators/payment.validators.js';

const r = Router();
r.use(requireAuth);
r.get('/methods', c.methods);
r.get('/accounts', c.listAccounts);
r.post('/accounts', validate({ body: accountSchema }), c.saveAccount);
r.put('/accounts/:id', validate({ body: accountSchema }), c.saveAccount);
r.post('/accounts/:id/default', c.setDefault);
r.delete('/accounts/:id', c.removeAccount);
export default r;