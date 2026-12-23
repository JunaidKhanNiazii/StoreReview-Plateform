import { Referral } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { creditUser } from '../ledger.service.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';

const processed = () => ApiError.conflict('Already processed', 'ALREADY_PROCESSED');

export async function approve(admin, id, req) {
  const ref = await withTransaction(async (session) => {
    const cur = await Referral.findById(id).session(session);
    if (!cur) throw ApiError.notFound('Referral not found');
    if (cur.status === 'pending') {
      throw ApiError.badRequest('Waiting for email verification', 'WAITING_VERIFICATION');
    }
    const r = await Referral.findOneAndUpdate(
      { _id: id, status: 'awaiting_approval' },
      { status: 'credited', reviewedBy: admin._id, reviewedAt: new Date() },
      { returnDocument: 'after', session }
    );
    if (!r) throw processed();
    await creditUser({
      userId: r.referrer, type: 'referral_commission', amount: r.commission,
      uniqueKey: `referral:${r.referrer}:${r.newUser}:${r.level}`,
      referenceType: 'referral', reference: r._id, snapshot: r.ruleSnapshot?.toObject?.() ?? r.ruleSnapshot,
    }, session);
    await notify({
      userId: r.referrer, type: 'referral_credited', title: 'Referral commission added',
      message: `Rs. ${r.commission} was added to your wallet.`,
    }, session);
    return r;
  });
  await logAudit({ req, action: 'Approved referral', actionType: 'approve', entityType: 'referral',
    entityId: ref._id, summary: `Rs. ${ref.commission}, level ${ref.level}`, after: { status: 'credited' } });
  return { id: ref.id, status: 'credited', commission: ref.commission };
}

export async function reject(admin, id, reason, req) {
  const cur = await Referral.findById(id);
  if (!cur) throw ApiError.notFound('Referral not found');
  if (cur.status === 'pending') {
    throw ApiError.badRequest('Waiting for email verification', 'WAITING_VERIFICATION');
  }
  const r = await Referral.findOneAndUpdate(
    { _id: id, status: 'awaiting_approval' },
    { status: 'rejected', rejectReason: reason, reviewedBy: admin._id, reviewedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!r) throw processed();
  await notify({ userId: r.referrer, type: 'referral_rejected', title: 'Referral rejected',
    message: 'A referral commission was rejected.', reason });
  await logAudit({ req, action: 'Rejected referral', actionType: 'reject', entityType: 'referral',
    entityId: r._id, summary: reason, after: { status: 'rejected', reason } });
  return { id: r.id, status: 'rejected' };
}

export async function bulkApprove(admin, ids, req) {
  let approved = 0, skipped = 0, totalAmount = 0;
  for (const id of ids) {
    try { const r = await approve(admin, id, req); approved++; totalAmount += r.commission; }
    catch { skipped++; }
  }
  return { approved, skipped, totalAmount };
}

export async function bulkReject(admin, ids, reason, req) {
  let rejected = 0, skipped = 0;
  for (const id of ids) {
    try { await reject(admin, id, reason, req); rejected++; } catch { skipped++; }
  }
  return { rejected, skipped };
}