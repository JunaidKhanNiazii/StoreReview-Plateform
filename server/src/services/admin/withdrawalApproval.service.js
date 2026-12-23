import { Withdrawal } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { setStatus } from '../ledger.service.js';
import { refundWithdrawal } from '../withdrawal.service.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';

const processed = () => ApiError.conflict('Already processed', 'ALREADY_PROCESSED');

// Paisa request par hi kat chuka (hold). Yahan sirf final status.
export async function markPaid(admin, id, { transactionId, proofUrl, note = '' }, req) {
  const w = await withTransaction(async (session) => {
    const doc = await Withdrawal.findOneAndUpdate(
      { _id: id, status: 'pending' },
      { status: 'completed', adminTransactionId: transactionId, proofUrl, note,
        reviewedBy: admin._id, reviewedAt: new Date(), paidAt: new Date() },
      { returnDocument: 'after', session }
    );
    if (!doc) throw processed();
    await setStatus(doc.holdTransaction, 'completed', session);
    await notify({ userId: doc.user, type: 'withdrawal_approved', title: 'Withdrawal sent',
      message: `Rs. ${doc.amount - (doc.fee || 0)} was sent to your ${doc.methodName} account.` }, session);
    return doc;
  });
  await logAudit({ req, action: 'Marked withdrawal as paid', actionType: 'approve', entityType: 'withdrawal',
    entityId: w._id, summary: `Rs. ${w.amount} to ${w.accountNumber}`, after: { status: 'completed', transactionId } });
  return { id: w.id, status: 'completed' };
}

export async function reject(admin, id, reason, req) {
  const w = await withTransaction(async (session) => {
    const doc = await Withdrawal.findOneAndUpdate(
      { _id: id, status: 'pending' },
      { status: 'rejected', rejectReason: reason, reviewedBy: admin._id, reviewedAt: new Date() },
      { returnDocument: 'after', session }
    );
    if (!doc) throw processed();
    await refundWithdrawal(doc, session);
    await notify({ userId: doc.user, type: 'withdrawal_rejected', title: 'Withdrawal rejected',
      message: `Rs. ${doc.amount} was returned to your balance.`, reason }, session);
    return doc;
  });
  await logAudit({ req, action: 'Rejected withdrawal', actionType: 'reject', entityType: 'withdrawal',
    entityId: w._id, summary: reason, after: { status: 'rejected', reason } });
  return { id: w.id, status: 'rejected' };
}