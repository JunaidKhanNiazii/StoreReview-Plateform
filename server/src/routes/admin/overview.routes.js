import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/overview.controller.js';
import { auditListQuery } from '../../validators/admin.validators.js';

const r = Router();
r.get('/dashboard', c.dashboard);
r.get('/audit-logs', validate({ query: auditListQuery }), c.auditList);
r.get('/audit-logs/:id', c.auditDetail);
export default r;