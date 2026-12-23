import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/referrals.controller.js';
import { reasonSchema, bulkSchema, bulkRejectSchema, listQuery } from '../../validators/admin.validators.js';

const r = Router();
r.get('/referrals', validate({ query: listQuery }), c.list);
r.post('/referrals/bulk-approve', validate({ body: bulkSchema }), c.bulkApprove);
r.post('/referrals/bulk-reject', validate({ body: bulkRejectSchema }), c.bulkReject);
r.post('/referrals/:id/approve', c.approve);
r.post('/referrals/:id/reject', validate({ body: reasonSchema }), c.reject);
export default r;