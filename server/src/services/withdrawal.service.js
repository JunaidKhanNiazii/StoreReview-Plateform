import { Withdrawal, UserPaymentAccount, PaymentMethod } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { withTransaction } from '../utils/withTransaction.js';
import { pktDateKey } from '../utils/date.js';
import { debitUser, creditUser, setStatus } from './ledger.service.js';
import { getSection } from './settings.service.js';
import { notify } from './notification.service.js';

const requestNo = () =>
  `WD-${pktDateKey().replace(/-/g, '')}-${String(Math.floor(Math.random() * 9000) + 1000)}`;

export async function createWithdrawal(user, { amount, accountId }) {
  if (!user.emailVerified) {
    throw ApiError.forbidden('Please verify your email before withdrawing', 'EMAIL_NOT_VERIFIED');
  }
  const s = await getSection('withdrawals');
  if (amount < s.minWithdrawal) {
    throw ApiError.badRequest(`Minimum withdrawal is Rs. ${s.minWithdrawal}`, 'BELOW_MINIMUM');
  }
  if (s.maxPerRequest && amount > s.maxPerRequest) {
    throw ApiError.badRequest(`Maximum per request is Rs. ${s.maxPerRequest}`, 'ABOVE_MAXIMUM');
  }
  if (await Withdrawal.exists({ user: user._id, status: 'pending' })) {
    throw ApiError.conflict('You already have a withdrawal under review', 'WITHDRAWAL_PENDING');
  }

  const account = await UserPaymentAccount.findOne({ _id: accountId, user: user._id });
  if (!account) throw ApiError.badRequest('Payment account not found', 'ACCOUNT_NOT_FOUND');
  const method = await PaymentMethod.findOne({ _id: account.method, status: 'active' });
  if (!method) throw ApiError.badRequest('This payment method is not available', 'METHOD_UNAVAILABLE');

  const fee = s.feeType === 'percent' ? Math.floor((amount * s.withdrawalFee) / 100) : s.withdrawalFee || 0;

  return withTransaction(async (session) => {
    const [w] = await Withdrawal.create(
      [{
        requestNo: requestNo(), user: user._id, amount, fee,
        method: method._id, methodName: method.name,
        accountTitle: account.accountTitle, accountNumber: account.accountNumber,
      }],
      { session }
    );
    // Foran hold: balance kam, entry pending
    const { tx } = await debitUser(
      {
        userId: user._id, type: 'withdrawal', amount, status: 'pending',
        uniqueKey: `withdrawal:${w._id}`, referenceType: 'withdrawal', reference: w._id,
        snapshot: { fee, method: method.name, accountNumber: account.accountNumber },
      },
      session
    );
    w.holdTransaction = tx._id;
    await w.save({ session });
    return w;
  });
}

export async function getStatus(user, id) {
  const w = await Withdrawal.findOne({ _id: id, user: user._id });
  if (!w) throw ApiError.notFound('Request not found');
  return {
    id: w.id, type: 'withdrawal', status: w.status === 'completed' ? 'approved' : w.status,
    submittedAt: w.createdAt, amount: w.amount, rejectReason: w.rejectReason,
  };
}

// User khud pending request cancel kare: paisa wapis
export async function cancelWithdrawal(user, id) {
  return withTransaction(async (session) => {
    const w = await Withdrawal.findOneAndUpdate(
      { _id: id, user: user._id, status: 'pending' },
      { status: 'rejected', rejectReason: 'Cancelled by user', reviewedAt: new Date() },
      { new: true, session }
    );
    if (!w) throw ApiError.badRequest('Request cannot be cancelled', 'CANNOT_CANCEL');
    await refundWithdrawal(w, session);
    return { success: true };
  });
}

// Reject/cancel dono yahi use karenge (admin side Part 6 mein bhi)
export async function refundWithdrawal(w, session) {
  await setStatus(w.holdTransaction, 'rejected', session);
  await creditUser(
    {
      userId: w.user, type: 'withdrawal_refund', amount: w.amount,
      uniqueKey: `withdrawal_refund:${w._id}`, referenceType: 'withdrawal', reference: w._id,
      reason: w.rejectReason,
    },
    session
  );
}