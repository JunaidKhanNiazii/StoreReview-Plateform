import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/account.controller.js';
import { accountSchema, adminPasswordSchema } from '../../validators/admin.validators.js';

const r = Router();
r.get('/account', c.get);
r.put('/account', validate({ body: accountSchema }), c.update);
r.post('/account/change-password', validate({ body: adminPasswordSchema }), c.password);
r.get('/account/sessions', c.sessions);
r.post('/account/sessions/logout-others', c.logoutOthers);
r.get('/account/activity', c.activity);
export default r;