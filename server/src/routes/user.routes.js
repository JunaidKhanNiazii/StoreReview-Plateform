import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as c from '../controllers/user.controller.js';
import { profileSchema, passwordSchema } from '../validators/user.validators.js';

const r = Router();
r.use(requireAuth);
r.get('/profile', c.profile);
r.put('/profile', validate({ body: profileSchema }), c.updateProfile);
r.post('/change-password', validate({ body: passwordSchema }), c.changePassword);
export default r;