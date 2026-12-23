import { asyncHandler } from '../../utils/asyncHandler.js';
import * as s from '../../services/admin/report.service.js';

const wrap = (fn) => asyncHandler(async (req, res) => res.json(await fn(req.query)));
export const earnings = wrap(s.earnings);
export const withdrawals = wrap(s.withdrawals);
export const bonuses = wrap(s.bonuses);
export const referrals = wrap(s.referrals);
export const users = wrap(s.users);
export const packages = wrap(s.packages);