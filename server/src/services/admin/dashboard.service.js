import {
  User, UserPackage, Wallet, Transaction, TaskSubmission, PackageRequest, Withdrawal, Referral,
  SupportTicket, Bonus, UserBonus, AuditLog,
} from '../../models/index.js';
import { startOfPktDay, addDays } from '../../utils/date.js';

const oldest = async (Model, q) => (await Model.findOne(q).sort({ createdAt: 1 }).select('createdAt'))?.createdAt || null;

export async function getPendingCounts() {
  const [taskSubmissions, packageRequests, withdrawals, referralApprovals] = await Promise.all([
    TaskSubmission.countDocuments({ status: 'pending' }),
    PackageRequest.countDocuments({ status: 'pending' }),
    Withdrawal.countDocuments({ status: 'pending' }),
    Referral.countDocuments({ status: 'awaiting_approval' }),
  ]);
  return { taskSubmissions, packageRequests, withdrawals, referralApprovals };
}

export async function getDashboard() {
  const now = new Date();
  const today = startOfPktDay(now);
  const sumBy = (type, from, extra = {}) => Transaction.aggregate([
    { $match: { type, createdAt: { $gte: from }, status: { $in: ['credited', 'completed', 'pending'] }, ...extra } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]).then((r) => r[0]?.total || 0);

  const [totalUsers, activePackages, earningsToday, withdrawalsToday, liability, counts,
    oPkg, oSub, oWd, oRef] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    UserPackage.countDocuments({ status: 'active', expiryDate: { $gt: now } }),
    sumBy('task_payment', today),
    sumBy('withdrawal', today),
    Wallet.aggregate([{ $group: { _id: null, total: { $sum: '$balance' } } }]).then((r) => r[0]?.total || 0),
    getPendingCounts(),
    oldest(PackageRequest, { status: 'pending' }), oldest(TaskSubmission, { status: 'pending' }),
    oldest(Withdrawal, { status: 'pending' }), oldest(Referral, { status: 'awaiting_approval' }),
  ]);

  // 7 din ka chart
  const weekStart = startOfPktDay(addDays(now, -6));
  const rows = await Transaction.aggregate([
    { $match: { createdAt: { $gte: weekStart }, type: { $in: ['task_payment', 'withdrawal'] }, status: { $in: ['credited', 'completed', 'pending'] } } },
    { $group: {
      _id: { d: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: '+05:00' } }, t: '$type' },
      total: { $sum: '$amount' } } },
  ]);
  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(addDays(now, -i).getTime() + 5 * 3600000).toISOString().slice(0, 10);
    weekly.push({
      date: d,
      earnings: rows.find((r) => r._id.d === d && r._id.t === 'task_payment')?.total || 0,
      withdrawals: rows.find((r) => r._id.d === d && r._id.t === 'withdrawal')?.total || 0,
    });
  }

  const soon = addDays(now, 3);
  const [expiringPkgs, expiringBonuses, oldTickets, activity] = await Promise.all([
    UserPackage.countDocuments({ status: 'active', expiryDate: { $gt: now, $lte: soon } }),
    UserBonus.countDocuments({ status: 'granted', expiresAt: { $gt: now, $lte: addDays(now, 1) } }),
    SupportTicket.countDocuments({ status: 'open', createdAt: { $lt: addDays(now, -1) } }),
    AuditLog.find().sort({ createdAt: -1 }).limit(10).select('who action createdAt entityLabel'),
  ]);

  return {
    stats: { totalUsers, activePackages, todayTaskEarnings: earningsToday, todayWithdrawals: withdrawalsToday, walletLiability: liability },
    pending: {
      taskSubmissions: { count: counts.taskSubmissions, oldestAt: oSub },
      packageRequests: { count: counts.packageRequests, oldestAt: oPkg },
      withdrawals: { count: counts.withdrawals, oldestAt: oWd },
      referralApprovals: { count: counts.referralApprovals, oldestAt: oRef },
    },
    weekly,
    activity,
    alerts: { packagesExpiringSoon: expiringPkgs, bonusesExpiringToday: expiringBonuses, openTicketsOver24h: oldTickets },
  };
}