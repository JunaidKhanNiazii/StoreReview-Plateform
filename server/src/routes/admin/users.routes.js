import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/users.controller.js';
import { reasonSchema, userListQuery, adjustSchema } from '../../validators/admin.validators.js';

const r = Router();
r.get('/users', validate({ query: userListQuery }), c.list);
r.get('/users/:id', c.detail);
r.post('/users/:id/block', validate({ body: reasonSchema }), c.block);
r.post('/users/:id/unblock', c.unblock);
r.post('/users/:id/verify-email', c.verifyEmail);
r.post('/users/:id/reset-password', c.resetPassword);
r.post('/users/:id/adjust-balance', validate({ body: adjustSchema }), c.adjust);
export default r;