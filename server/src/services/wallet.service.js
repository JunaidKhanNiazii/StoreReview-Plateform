import { TaskSubmission, Withdrawal, Transaction } from '../models/index.js';
import { walletSummary } from './ledger.service.js';
import { getActivePackage, upgradeDaysLeft } from './package.service.js';
import { getAll } from './settings.service.js';
import { daysLeft } from '../utils/date.js';

export async function getWallet(user) {
  const [sum, pendingSubs, current, settings, upgrade, recent] = await Promise.all([
    walletSummary(user._id),
    TaskSubmission.aggregate([
      { $match: { user: user._id, status: 'pending' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    getActivePackage(user._id),
    getAll(),
    upgradeDaysLeft(user),
    Transaction.find({ user: user._id }).sort({ createdAt: -1 }).limit(5),
  ]);

  const pendingTaskPayments = pendingSubs[0]?.total || 0;
  return {
    currentBalance: sum.currentBalance,
    approvedTaskPayments: sum.approvedTaskPayments,
    pendingTaskPayments,
    bonusAmount: sum.bonusAmount,
    referralCommission: sum.referralCommission,
    pendingWithdrawal: sum.pendingWithdrawal,
    totalApprovedWithdrawal: sum.totalApprovedWithdrawal,
    // Review Balance = ab tak ki total earning
    reviewBalance: sum.currentBalance + sum.pendingWithdrawal + sum.totalApprovedWithdrawal,
    upgradeDaysLeft: upgrade,
    activePackage: current && {
      name: current.snapshot.name, investment: current.snapshot.investment,
      dailyEarning: current.snapshot.dailyEarning,
      startDate: current.startDate, expiryDate: current.expiryDate,
      daysLeft: daysLeft(current.expiryDate),
    },
    settings: {
      minWithdrawal: settings.withdrawals.minWithdrawal,
      processingTime: settings.withdrawals.processingTime,
    },
    rules: [...settings.rules.payment, ...settings.rules.withdrawal],
    recentTransactions: recent,
  };
}

export async function listWithdrawals(user, { page = 1, limit = 20, status }) {
  const q = { user: user._id };
  if (status) q.status = status;
  const [rows, total] = await Promise.all([
    Withdrawal.find(q).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Withdrawal.countDocuments(q),
  ]);
  return { rows, total, page, hasMore: page * limit < total };
}

export async function listTransactions(user, { page = 1, limit = 20, type, direction }) {
  const q = { user: user._id };
  if (type) q.type = type;
  if (direction) q.direction = direction;
  const [rows, total] = await Promise.all([
    Transaction.find(q).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(q),
  ]);
  return { rows, total, page, hasMore: page * limit < total };
}