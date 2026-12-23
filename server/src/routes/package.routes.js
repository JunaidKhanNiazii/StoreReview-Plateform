import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as c from '../controllers/package.controller.js';
import { requestSchema } from '../validators/package.validators.js';

const r = Router();
r.use(requireAuth);
r.get('/', c.list);
r.get('/requests/:id', c.getRequest);
r.post('/requests', validate({ body: requestSchema }), c.createRequest);
r.post('/requests/:id/cancel', c.cancelRequest);
r.get('/:id', c.get);
export default r;