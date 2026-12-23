import { Referral } from '../../models/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as svc from '../../services/admin/referralApproval.service.js';

export const list = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const q = status && status !== 'all' ? { status } : {};
  const [rows, total, counts] = await Promise.all([
    Referral.find(q)
      .populate('referrer', 'name email')
      .populate('newUser', 'name email emailVerified signupIp')
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Referral.countDocuments(q),
    Referral.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  const c = Object.fromEntries(counts.map((x) => [x._id, x.n]));
  res.json({ rows, total, page, pageCount: Math.ceil(total / limit), counts: c });
});

export const approve = asyncHandler(async (req, res) => res.json(await svc.approve(req.user, req.params.id, req)));
export const reject = asyncHandler(async (req, res) => res.json(await svc.reject(req.user, req.params.id, req.body.reason, req)));
export const bulkApprove = asyncHandler(async (req, res) => res.json(await svc.bulkApprove(req.user, req.body.ids, req)));
export const bulkReject = asyncHandler(async (req, res) => res.json(await svc.bulkReject(req.user, req.body.ids, req.body.reason, req)));