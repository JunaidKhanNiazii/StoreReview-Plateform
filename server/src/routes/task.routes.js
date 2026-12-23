import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as c from '../controllers/task.controller.js';
import { progressSchema, completeSchema, submitSchema } from '../validators/task.validators.js';

const r = Router();
r.use(requireAuth);
r.get('/platforms', c.platforms);
r.get('/platforms/:platformId/stores', c.stores);
r.post('/stores/:storeId/start', c.start);
r.post('/sessions/:id/progress', validate({ body: progressSchema }), c.progress);
r.post('/sessions/:id/open-link', c.openLink);
r.post('/sessions/:id/complete', validate({ body: completeSchema }), c.complete);
r.post('/sessions/:id/submit', validate({ body: submitSchema }), c.submit);
export default r;