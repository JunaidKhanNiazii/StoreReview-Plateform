import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import * as c from '../../controllers/admin/reports.controller.js';
import { reportQuery } from '../../validators/admin.validators.js';

const r = Router();
const q = validate({ query: reportQuery });
r.get('/reports/earnings', q, c.earnings);
r.get('/reports/withdrawals', q, c.withdrawals);
r.get('/reports/bonuses', q, c.bonuses);
r.get('/reports/referrals', q, c.referrals);
r.get('/reports/users', q, c.users);
r.get('/reports/packages', q, c.packages);
export default r;