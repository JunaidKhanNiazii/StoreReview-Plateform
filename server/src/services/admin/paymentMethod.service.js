import { PaymentMethod, PackageRequest } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { logAudit } from '../audit.service.js';

const plain = (d) => JSON.parse(JSON.stringify(d));
const find = async (id) => {
  const m = await PaymentMethod.findById(id);
  if (!m) throw ApiError.notFound('Payment method not found', 'METHOD_NOT_FOUND');
  return m;
};

export async function list() {
  const methods = await PaymentMethod.find().sort({ order: 1 });
  const counts = await PackageRequest.aggregate([
    { $match: { status: 'pending' } }, { $group: { _id: '$method', n: { $sum: 1 } } },
  ]);
  const m = new Map(counts.map((c) => [String(c._id), c.n]));
  return methods.map((x) => ({ ...x.toJSON(), pendingRequests: m.get(String(x._id)) || 0 }));
}
export const get = find;

export async function create(body, req) {
  const { reason, ...data } = body;
  if (await PaymentMethod.exists({ name: data.name })) throw ApiError.conflict('Method already exists', 'DUPLICATE');
  const m = await PaymentMethod.create(data);
  await logAudit({ req, action: 'Created payment method', actionType: 'create', entityType: 'payment_method',
    entityId: m._id, entityLabel: m.name, after: plain(m) });
  return m;
}

export async function update(id, body, req) {
  const { reason, ...data } = body;
  const m = await find(id);
  const before = plain(m);
  if (data.receivingAccountNumber !== m.receivingAccountNumber && !reason) {
    throw ApiError.badRequest('Reason is required when the receiving account number changes', 'REASON_REQUIRED');
  }
  if (data.status === 'inactive' && m.status === 'active') await assertNotLastActive(id);
  Object.assign(m, data);
  await m.save();
  await logAudit({ req, action: 'Updated payment method', actionType: 'update', entityType: 'payment_method',
    entityId: m._id, entityLabel: m.name, summary: reason || '', before, after: plain(m) });
  return m;
}

async function assertNotLastActive(id) {
  const others = await PaymentMethod.countDocuments({ status: 'active', _id: { $ne: id } });
  if (others === 0) throw ApiError.badRequest('At least one method must stay active', 'LAST_ACTIVE_METHOD');
}

export async function setStatus(id, status, req) {
  if (!['active', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const m = await find(id);
  if (status === 'inactive') await assertNotLastActive(id);
  const before = { status: m.status };
  m.status = status;
  await m.save();
  await logAudit({ req, action: `Payment method ${status}`, actionType: 'update', entityType: 'payment_method',
    entityId: m._id, entityLabel: m.name, before, after: { status } });
  return m;
}

export async function reorder(id, direction, req) {
  const all = await PaymentMethod.find().sort({ order: 1, createdAt: 1 });
  const i = all.findIndex((p) => String(p._id) === String(id));
  if (i < 0) throw ApiError.notFound('Payment method not found', 'METHOD_NOT_FOUND');
  const j = direction === 'up' ? i - 1 : i + 1;
  if (j >= 0 && j < all.length) [all[i], all[j]] = [all[j], all[i]];
  await Promise.all(all.map((p, k) => PaymentMethod.updateOne({ _id: p._id }, { order: k + 1 })));
  await logAudit({ req, action: 'Reordered payment methods', actionType: 'update', entityType: 'payment_method', entityId: id });
  return list();
}