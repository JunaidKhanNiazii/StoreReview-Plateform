import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/bonuses.controller.js';
import { bonusSchema, bonusListQuery, statusSchema, reasonSchema } from '../../validators/admin.validators.js';

const r = Router();
r.get('/bonuses', validate({ query: bonusListQuery }), c.list);
r.post('/bonuses', validate({ body: bonusSchema }), c.create);
r.get('/bonuses/:id', c.get);
r.put('/bonuses/:id', validate({ body: bonusSchema }), c.update);
r.post('/bonuses/:id/duplicate', c.duplicate);
r.patch('/bonuses/:id/status', validate({ body: statusSchema }), c.status);
r.get('/bonuses/:id/grants', c.grants);
r.post('/bonuses/:id/grants/:grantId/revoke', validate({ body: reasonSchema }), c.revoke);
export default r;