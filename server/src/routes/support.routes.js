import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as c from '../controllers/support.controller.js';
import { createSchema, replySchema } from '../validators/support.validators.js';

const r = Router();
r.use(requireAuth);
r.get('/settings', c.settings);
r.get('/tickets', c.list);
r.post('/tickets', validate({ body: createSchema }), c.create);
r.get('/tickets/:id', c.get);
r.post('/tickets/:id/reply', validate({ body: replySchema }), c.reply);
r.post('/tickets/:id/close', c.close);
export default r;