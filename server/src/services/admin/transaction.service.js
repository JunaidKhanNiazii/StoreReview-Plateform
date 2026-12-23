import mongoose from 'mongoose';
import { Transaction, User } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { reverseEntry } from '../ledger.service.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';

async function buildQuery(f) {
  const q = {};
  if (f.type) q.type = f.type;
  if (f.direction) q.direction = f.direction;
  if (f.status) q.status = f.status;
  if (f.amountMin != null || f.amountMax != null) {
    q.amount = {};
    if (f.amountMin != null) q.amount.$gte = f.amountMin;
    if (f.amountMax != null) q.amount.$lte = f.amountMax;
  }
  if (f.dateFrom || f.dateTo) {
    q.createdAt = {};
    if (f.dateFrom) q.createdAt.$gte = new Date(f.dateFrom);
    if (f.dateTo) q.createdAt.$lte = new Date(new Date(f.dateTo).getTime() + 86400000 - 1);
  }
  if (f.search) {
    const s = f.search;
    const rx = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const users = await User.find({ $or: [{ name: rx }, { email: rx }] }).select('_id');
    const ors = [{ uniqueKey: rx }, { user: { $in: users.map((u) => u._id) } }];
    if (mongoose.isValidObjectId(s)) ors.push({ _id: s }, { reference: s });
    q.$or = ors;
  }
  return q;
}

export async function list(f) {
  const q = await buildQuery(f);
  const sort = { [f.sortKey]: f.sortDir === 'asc' ? 1 : -1 };
  const [rows, total, agg] = await Promise.all([
    Transaction.find(q).populate('user', 'name email').sort(sort).skip((f.page - 1) * f.limit).limit(f.limit),
    Transaction.countDocuments(q),
    Transaction.aggregate([
      { $match: q },
      { $group: { _id: { d: '$direction', s: '$status' }, total: { $sum: '$amount' } } },
    ]),
  ]);
  const sum = (fn) => agg.filter((a) => fn(a._id)).reduce((s, a) => s + a.total, 0);
  return {
    rows, total, page: f.page, pageCount: Math.ceil(total / f.limit),
    summary: {
      credited: sum((k) => k.d === 'credit' && ['credited', 'completed'].includes(k.s)),
      debited: sum((k) => k.d === 'debit' && ['credited', 'completed'].includes(k.s)),
      pending: sum((k) => k.s === 'pending'),
      count: total,
    },
  };
}

export async function detail(id) {
  const tx = await Transaction.findById(id).populate('user', 'name email');
  if (!tx) throw ApiError.notFound('Transaction not found', 'TX_NOT_FOUND');
  const reversedBy = await Transaction.findOne({ reversalOf: tx._id });
  return { ...tx.toJSON(), reversedBy };
}

export async function reverse(admin, id, reason, req) {
  const tx = await withTransaction((session) => reverseEntry({ txId: id, reason, adminId: admin._id }, session));
  await notify({
    userId: tx.user, type: tx.direction === 'credit' ? 'bonus_credited' : 'payment_rejected',
    title: 'Transaction reversed',
    message: `A previous transaction of Rs. ${tx.amount} was reversed by admin.`, reason,
  });
  await logAudit({ req, action: 'Reversed transaction', actionType: 'adjust', entityType: 'transaction',
    entityId: id, summary: reason, after: { reversal: String(tx._id), amount: tx.amount } });
  return tx;
}