import { PackageRequest, TaskSubmission, Withdrawal, Referral } from '../../models/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import * as pkg from '../../services/admin/packageApproval.service.js';
import * as sub from '../../services/admin/submissionApproval.service.js';
import * as wd from '../../services/admin/withdrawalApproval.service.js';

const lister = (Model, populate) => asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const q = status && status !== 'all' ? { status } : {};
  const [rows, total] = await Promise.all([
    Model.find(q).populate('user', 'name email').sort({ createdAt: status === 'pending' ? 1 : -1 })
      .skip((page - 1) * limit).limit(limit),
    Model.countDocuments(q),
  ]);
  res.json({ rows, total, page, pageCount: Math.ceil(total / limit) });
});

export const listPackageRequests = lister(PackageRequest);
export const listSubmissions = lister(TaskSubmission);
export const listWithdrawals = lister(Withdrawal);

export const pendingCounts = asyncHandler(async (_req, res) => {
  const referralApprovals = await Referral.countDocuments({ status: 'awaiting_approval' });
  const [taskSubmissions, packageRequests, withdrawals] = await Promise.all([
    TaskSubmission.countDocuments({ status: 'pending' }),
    PackageRequest.countDocuments({ status: 'pending' }),
    Withdrawal.countDocuments({ status: 'pending' }),
  ]);
  res.json({ taskSubmissions, packageRequests, withdrawals, referralApprovals }); // referral 6B mein
});

export const pkgApprove = asyncHandler(async (req, res) => res.json(await pkg.approve(req.user, req.params.id, req)));
export const pkgReject = asyncHandler(async (req, res) => res.json(await pkg.reject(req.user, req.params.id, req.body.reason, req)));
export const subApprove = asyncHandler(async (req, res) => res.json(await sub.approve(req.user, req.params.id, req)));
export const subReject = asyncHandler(async (req, res) => res.json(await sub.reject(req.user, req.params.id, req.body.reason, req)));
export const subBulkApprove = asyncHandler(async (req, res) => res.json(await sub.bulkApprove(req.user, req.body.ids, req)));
export const subBulkReject = asyncHandler(async (req, res) => res.json(await sub.bulkReject(req.user, req.body.ids, req.body.reason, req)));
export const wdMarkPaid = asyncHandler(async (req, res) => res.json(await wd.markPaid(req.user, req.params.id, req.body, req)));
export const wdReject = asyncHandler(async (req, res) => res.json(await wd.reject(req.user, req.params.id, req.body.reason, req)));