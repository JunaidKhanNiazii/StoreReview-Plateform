import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import approvals from './approvals.routes.js';
import referrals from './referrals.routes.js';
import users from './users.routes.js';
import transactions from './transactions.routes.js';
import catalog from './catalog.routes.js';
import storesTasks from './storesTasks.routes.js';
import system from './system.routes.js';
import bonuses from './bonuses.routes.js';
import referralRules from './referralRules.routes.js';
import tickets from './tickets.routes.js';
import overview from './overview.routes.js';
import reports from './reports.routes.js';
import account from './account.routes.js';

const r = Router();
r.use(requireAuth, requireRole('admin')); // har admin route yahan protected
r.use('/', approvals);
r.use('/', referrals);
r.use('/', users);
r.use('/', transactions);
r.use('/', catalog);
r.use('/', storesTasks);
r.use('/', system);
r.use('/', bonuses);
r.use('/', referralRules);
r.use('/', tickets);
r.use('/', overview);
r.use('/', reports);
r.use('/', account);
// 6B-6E ke routes yahan judein ge
export default r;