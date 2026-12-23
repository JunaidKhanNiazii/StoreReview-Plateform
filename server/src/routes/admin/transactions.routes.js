import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/transactions.controller.js';
import { txListQuery, reversalSchema } from '../../validators/admin.validators.js';

const r = Router();
r.get('/transactions', validate({ query: txListQuery }), c.list);
r.get('/transactions/:id', c.detail);
r.post('/transactions/:id/reversal', validate({ body: reversalSchema }), c.reverse);
export default r;