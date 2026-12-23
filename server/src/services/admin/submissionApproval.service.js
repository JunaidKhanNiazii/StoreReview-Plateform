import { TaskSubmission } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { creditUser } from '../ledger.service.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';
import { evaluateBonuses } from '../bonusEngine.service.js';

const processed = () => ApiError.conflict('Already processed', 'ALREADY_PROCESSED');

export async function approve(admin, id, req) {
  const sub = await withTransaction(async (session) => {
    const s = await TaskSubmission.findOneAndUpdate(
      { _id: id, status: 'pending' },
      { status: 'approved', reviewedBy: admin._id, reviewedAt: new Date() },
      { returnDocument: 'after', session }
    );
    if (!s) throw processed();
    const snap = { store: s.storeSnapshot?.name, platform: s.storeSnapshot?.platformName };
    if (s.payment > 0) {
      await creditUser({
        userId: s.user, type: 'task_payment', amount: s.payment, uniqueKey: `task:${s._id}`,
        referenceType: 'submission', reference: s._id, snapshot: snap
      }, session);
    }
    if (s.bonus > 0) {
      await creditUser({
        userId: s.user, type: 'task_bonus', amount: s.bonus, uniqueKey: `task_bonus:${s._id}`,
        referenceType: 'submission', reference: s._id, snapshot: snap
      }, session);
    }
    await notify({
      userId: s.user, type: 'payment_approved', title: 'Payment approved',
      message: `Rs. ${s.total} for ${s.storeSnapshot?.name} was added to your wallet.`
    }, session);
    await evaluateBonuses({ userId: s.user, submission: s }, session);
    return s;
  });
  await logAudit({
    req, action: 'Approved task submission', actionType: 'approve', entityType: 'task_submission',
    entityId: sub._id, summary: `Rs. ${sub.total}`, after: { status: 'approved', total: sub.total }
  });
  return { id: sub.id, status: 'approved', total: sub.total };
}

export async function reject(admin, id, reason, req) {
  const s = await TaskSubmission.findOneAndUpdate(
    { _id: id, status: 'pending' },
    { status: 'rejected', rejectReason: reason, reviewedBy: admin._id, reviewedAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!s) throw processed();
  await notify({
    userId: s.user, type: 'payment_rejected', title: 'Payment rejected',
    message: `Your review for ${s.storeSnapshot?.name} was rejected.`, reason
  });
  await logAudit({
    req, action: 'Rejected task submission', actionType: 'reject', entityType: 'task_submission',
    entityId: s._id, summary: reason, after: { status: 'rejected', reason }
  });
  return { id: s.id, status: 'rejected' };
}

export async function bulkApprove(admin, ids, req) {
  let approved = 0, skipped = 0, totalAmount = 0;
  for (const id of ids) {
    try { const r = await approve(admin, id, req); approved++; totalAmount += r.total; }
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