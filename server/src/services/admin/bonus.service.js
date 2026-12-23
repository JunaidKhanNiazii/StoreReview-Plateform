import { Bonus, UserBonus, User } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { withTransaction } from '../../utils/withTransaction.js';
import { postEntry } from '../ledger.service.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';

const plain = (d) => JSON.parse(JSON.stringify(d));
const find = async (id) => {
  const b = await Bonus.findById(id);
  if (!b) throw ApiError.notFound('Bonus not found', 'BONUS_NOT_FOUND');
  return b;
};
const computed = (b, now = new Date()) => {
  if (b.status === 'inactive') return 'inactive';
  if (b.endDate < now) return 'expired';
  if (b.startDate > now) return 'scheduled';
  return 'active';
};

export async function list({ tab, type, package: pkg, search }) {
  const q = {};
  if (type) q.type = type;
  if (pkg) q.package = pkg;
  if (search) q.name = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const all = await Bonus.find(q).populate('package', 'name').sort({ createdAt: -1 });
  const stats = await UserBonus.aggregate([
    { $match: { status: { $ne: 'revoked' } } },
    { $group: { _id: '$bonus', n: { $sum: 1 }, paid: { $sum: '$amount' } } },
  ]);
  const m = new Map(stats.map((s) => [String(s._id), s]));
  const rows = all.map((b) => ({
    ...b.toJSON(), computedStatus: computed(b),
    grantedCount: m.get(String(b._id))?.n || 0, totalPaid: m.get(String(b._id))?.paid || 0,
  }));
  const counts = { all: rows.length };
  for (const s of ['active', 'scheduled', 'expired', 'inactive']) counts[s] = rows.filter((r) => r.computedStatus === s).length;
  return { rows: tab === 'all' ? rows : rows.filter((r) => r.computedStatus === tab), counts };
}

export const get = async (id) => ({ ...(await find(id)).toJSON(), computedStatus: computed(await find(id)) });

export async function create(body, req) {
  const b = await Bonus.create(body);
  await logAudit({ req, action: 'Created bonus', actionType: 'create', entityType: 'bonus',
    entityId: b._id, entityLabel: b.name, after: plain(b) });
  return b;
}

export async function update(id, body, req) {
  const b = await find(id);
  const before = plain(b);
  Object.assign(b, body);
  await b.save();
  await logAudit({ req, action: 'Updated bonus', actionType: 'update', entityType: 'bonus',
    entityId: b._id, entityLabel: b.name, summary: 'Applies to new grants only', before, after: plain(b) });
  return b;
}

export async function duplicate(id, req) {
  const src = (await find(id)).toObject();
  delete src._id; delete src.createdAt; delete src.updatedAt; delete src.__v;
  const b = await Bonus.create({ ...src, name: `${src.name} (Copy)`, status: 'inactive' });
  await logAudit({ req, action: 'Duplicated bonus', actionType: 'create', entityType: 'bonus',
    entityId: b._id, entityLabel: b.name });
  return b;
}

export async function setStatus(id, status, req) {
  if (!['active', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const b = await find(id);
  const before = { status: b.status };
  b.status = status;
  await b.save();
  await logAudit({ req, action: `Bonus ${status}`, actionType: 'update', entityType: 'bonus',
    entityId: b._id, entityLabel: b.name, before, after: { status } });
  return b;
}

export async function grants(id) {
  const b = await find(id);
  const rows = await UserBonus.find({ bonus: id }).populate('user', 'name email').sort({ grantedAt: -1 });
  return { bonus: b, grants: rows, totalPaid: rows.filter((g) => g.status !== 'revoked').reduce((s, g) => s + g.amount, 0) };
}

export async function revoke(admin, id, grantId, reason, req) {
  const g = await withTransaction(async (session) => {
    const doc = await UserBonus.findOneAndUpdate(
      { _id: grantId, bonus: id, status: { $in: ['granted', 'expired'] } },
      { status: 'revoked', revokeReason: reason }, { returnDocument: 'after', session }
    );
    if (!doc) throw ApiError.conflict('Already revoked or not found', 'ALREADY_PROCESSED');
    // Balance kam nahi to debit; nahi to sirf jitna hai utna (negative nahi)
    await postEntry({
      userId: doc.user, type: 'bonus_revoke', direction: 'debit', amount: doc.amount,
      uniqueKey: `bonus_revoke:${doc._id}`, referenceType: 'bonus', reference: doc._id, reason,
      snapshot: { by: String(admin._id), bonusName: doc.bonusName },
    }, session);
    await notify({ userId: doc.user, type: 'payment_rejected', title: 'Bonus revoked',
      message: `Your bonus '${doc.bonusName}' was revoked.`, reason }, session);
    return doc;
  });
  await logAudit({ req, action: 'Revoked bonus grant', actionType: 'reject', entityType: 'bonus',
    entityId: id, summary: reason, after: { grant: String(g._id), amount: g.amount } });
  return g;
}