import {
  Transaction, TaskSubmission, Withdrawal, UserBonus, Referral, User, PackageRequest, UserPackage,
} from '../../models/index.js';
import { startOfPktDay, addDays } from '../../utils/date.js';

const DAY = 86400000;

export function resolveRange({ preset, from, to }) {
  const now = new Date();
  const todayStart = startOfPktDay(now);
  let start; let end = new Date(todayStart.getTime() + DAY - 1);
  if (preset === 'today') start = todayStart;
  else if (preset === '7d') start = addDays(todayStart, -6);
  else if (preset === '30d') start = addDays(todayStart, -29);
  else if (preset === 'month') {
    const p = new Date(now.getTime() + 5 * 3600000);
    start = new Date(Date.UTC(p.getUTCFullYear(), p.getUTCMonth(), 1) - 5 * 3600000);
  } else {
    start = from ? new Date(from) : addDays(todayStart, -6);
    end = to ? new Date(new Date(to).getTime() + DAY - 1) : end;
  }
  return { start, end };
}

const between = (r) => ({ $gte: r.start, $lte: r.end });
const day = (field = '$createdAt') => ({ $dateToString: { format: '%Y-%m-%d', date: field, timezone: '+05:00' } });
const chart = (rows, key = 'total') => rows.map((r) => ({ label: r._id, value: r[key] }));

export async function earnings(q) {
  const r = resolveRange(q);
  const [byStatus, byPlatform, daily] = await Promise.all([
    TaskSubmission.aggregate([
      { $match: { createdAt: between(r) } },
      { $group: { _id: '$status', n: { $sum: 1 }, total: { $sum: '$total' } } },
    ]),
    TaskSubmission.aggregate([
      { $match: { createdAt: between(r), status: 'approved' } },
      { $group: { _id: '$storeSnapshot.platformName', n: { $sum: 1 }, total: { $sum: '$total' } } },
      { $sort: { total: -1 } },
    ]),
    Transaction.aggregate([
      { $match: { createdAt: between(r), type: { $in: ['task_payment', 'task_bonus'] }, status: 'credited' } },
      { $group: { _id: day(), total: { $sum: '$amount' } } }, { $sort: { _id: 1 } },
    ]),
  ]);
  const g = (s) => byStatus.find((x) => x._id === s) || { n: 0, total: 0 };
  return {
    summary: { creditedCount: g('approved').n, pendingCount: g('pending').n, rejectedCount: g('rejected').n, totalPaid: g('approved').total },
    byPlatform: byPlatform.map((p) => ({ platform: p._id, count: p.n, total: p.total })),
    chart: chart(daily),
  };
}

export async function withdrawals(q) {
  const r = resolveRange(q);
  const [byStatus, byMethod, daily] = await Promise.all([
    Withdrawal.aggregate([{ $match: { createdAt: between(r) } }, { $group: { _id: '$status', n: { $sum: 1 }, total: { $sum: '$amount' } } }]),
    Withdrawal.aggregate([{ $match: { createdAt: between(r) } }, { $group: { _id: '$methodName', n: { $sum: 1 }, total: { $sum: '$amount' } } }]),
    Withdrawal.aggregate([{ $match: { createdAt: between(r) } }, { $group: { _id: day(), total: { $sum: '$amount' } } }, { $sort: { _id: 1 } }]),
  ]);
  const g = (s) => byStatus.find((x) => x._id === s) || { n: 0, total: 0 };
  const all = byStatus.reduce((a, b) => ({ n: a.n + b.n, total: a.total + b.total }), { n: 0, total: 0 });
  return {
    summary: { requested: all.total, approved: g('completed').total, rejected: g('rejected').total,
      pending: g('pending').total, average: all.n ? Math.round(all.total / all.n) : 0 },
    byMethod: byMethod.map((m) => ({ method: m._id, count: m.n, total: m.total })),
    chart: chart(daily),
  };
}

export async function bonuses(q) {
  const r = resolveRange(q);
  const [agg, byBonus, daily, active] = await Promise.all([
    UserBonus.aggregate([{ $match: { grantedAt: between(r) } }, { $group: { _id: '$status', n: { $sum: 1 }, total: { $sum: '$amount' } } }]),
    UserBonus.aggregate([{ $match: { grantedAt: between(r), status: { $ne: 'revoked' } } },
      { $group: { _id: '$bonusName', n: { $sum: 1 }, total: { $sum: '$amount' } } }, { $sort: { total: -1 } }]),
    UserBonus.aggregate([{ $match: { grantedAt: between(r), status: { $ne: 'revoked' } } },
      { $group: { _id: day('$grantedAt'), total: { $sum: '$amount' } } }, { $sort: { _id: 1 } }]),
    UserBonus.countDocuments({ status: 'granted', expiresAt: { $gt: new Date() } }),
  ]);
  const g = (s) => agg.find((x) => x._id === s) || { n: 0, total: 0 };
  return {
    summary: { grantedCount: agg.reduce((a, b) => a + b.n, 0), paid: g('granted').total + g('expired').total,
      expiredCount: g('expired').n, expiredValue: g('expired').total, activeBonuses: active },
    byBonus: byBonus.map((b) => ({ bonus: b._id, count: b.n, total: b.total })),
    chart: chart(daily),
  };
}

export async function referrals(q) {
  const r = resolveRange(q);
  const [byStatus, byLevel, top, daily] = await Promise.all([
    Referral.aggregate([{ $match: { createdAt: between(r) } }, { $group: { _id: '$status', n: { $sum: 1 }, total: { $sum: '$commission' } } }]),
    Referral.aggregate([{ $match: { createdAt: between(r) } }, { $group: { _id: '$level', n: { $sum: 1 }, total: { $sum: '$commission' } } }, { $sort: { _id: 1 } }]),
    Referral.aggregate([{ $match: { createdAt: between(r), status: 'credited' } },
      { $group: { _id: '$referrer', n: { $sum: 1 }, total: { $sum: '$commission' } } }, { $sort: { total: -1 } }, { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } }]),
    Referral.aggregate([{ $match: { createdAt: between(r) } }, { $group: { _id: day(), total: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
  ]);
  const g = (s) => byStatus.find((x) => x._id === s) || { n: 0, total: 0 };
  return {
    summary: { totalReferrals: byStatus.reduce((a, b) => a + b.n, 0), creditedCount: g('credited').n,
      pendingCount: g('pending').n + g('awaiting_approval').n, totalCommission: g('credited').total },
    byLevel: byLevel.map((l) => ({ level: l._id, count: l.n, total: l.total })),
    topReferrers: top.map((t) => ({ name: t.u[0]?.name, email: t.u[0]?.email, count: t.n, total: t.total })),
    chart: chart(daily),
  };
}

export async function users(q) {
  const r = resolveRange(q);
  const [signups, verified, blocked, daily] = await Promise.all([
    User.countDocuments({ role: 'user', createdAt: between(r) }),
    User.countDocuments({ role: 'user', createdAt: between(r), emailVerified: true }),
    User.countDocuments({ role: 'user', status: 'blocked' }),
    User.aggregate([{ $match: { role: 'user', createdAt: between(r) } }, { $group: { _id: day(), total: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
  ]);
  return { summary: { signups, verified, unverified: signups - verified, blocked }, chart: chart(daily) };
}

export async function packages(q) {
  const r = resolveRange(q);
  const [sales, byPackage, active, expired, payouts, daily] = await Promise.all([
    PackageRequest.aggregate([{ $match: { createdAt: between(r) } }, { $group: { _id: '$status', n: { $sum: 1 }, total: { $sum: '$amountToPay' } } }]),
    PackageRequest.aggregate([{ $match: { createdAt: between(r), status: 'approved' } },
      { $group: { _id: '$packageSnapshot.name', n: { $sum: 1 }, total: { $sum: '$amountToPay' } } }, { $sort: { total: -1 } }]),
    UserPackage.countDocuments({ status: 'active', expiryDate: { $gt: new Date() } }),
    UserPackage.countDocuments({ status: 'expired' }),
    Transaction.aggregate([
      { $match: { createdAt: between(r), status: { $in: ['credited', 'completed'] },
        type: { $in: ['task_payment', 'task_bonus', 'bonus', 'referral_commission', 'withdrawal'] } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } }]),
    PackageRequest.aggregate([{ $match: { createdAt: between(r), status: 'approved' } },
      { $group: { _id: day(), total: { $sum: '$amountToPay' } } }, { $sort: { _id: 1 } }]),
  ]);
  const s = (st) => sales.find((x) => x._id === st) || { n: 0, total: 0 };
  const p = (t) => payouts.find((x) => x._id === t)?.total || 0;
  const revenue = s('approved').total;
  // Withdrawal wapsi paisa hai, earnings (task+bonus+referral) asal kharcha; dono dikhate hain
  const taskPayouts = p('task_payment'), bonusPayouts = p('bonus') + p('task_bonus'), referralPayouts = p('referral_commission');
  const withdrawalPayouts = p('withdrawal');
  const totalPayouts = taskPayouts + bonusPayouts + referralPayouts;
  const ratio = revenue ? Math.round((totalPayouts / revenue) * 100) : 0;
  return {
    summary: { totalSales: sales.reduce((a, b) => a + b.n, 0), approvedSales: s('approved').n, totalRevenue: revenue,
      activePackages: active, expiredPackages: expired },
    byPackage: byPackage.map((x) => ({ package: x._id, count: x.n, total: x.total })),
    chart: chart(daily),
    profitCheck: { totalRevenue: revenue, taskPayouts, bonusPayouts, referralPayouts, withdrawalPayouts,
      totalPayouts, payoutRatio: ratio, warning: ratio > 70 },
  };
}