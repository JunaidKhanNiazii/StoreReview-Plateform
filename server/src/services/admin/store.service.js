import { Store, Task, TaskSubmission } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { logAudit } from '../audit.service.js';

const plain = (d) => JSON.parse(JSON.stringify(d));
const find = async (id) => {
  const s = await Store.findById(id).populate('platform', 'name');
  if (!s) throw ApiError.notFound('Store not found', 'STORE_NOT_FOUND');
  return s;
};

export async function list({ search, platform, status }) {
  const q = {};
  if (platform) q.platform = platform;
  if (status) q.status = status;
  if (search) {
    const rx = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    q.$or = [{ name: rx }, { category: rx }];
  }
  const stores = await Store.find(q).populate('platform', 'name order').sort({ displayOrder: 1, name: 1 });
  const counts = await Task.aggregate([{ $group: { _id: '$store', n: { $sum: 1 } } }]);
  const m = new Map(counts.map((c) => [String(c._id), c.n]));
  return stores.map((s) => ({ ...s.toJSON(), tasksCount: m.get(String(s._id)) || 0 }));
}

export const get = find;

export async function create(body, req) {
  if (await Store.exists({ platform: body.platform, name: body.name })) {
    throw ApiError.conflict('Store already exists on this platform', 'DUPLICATE');
  }
  const s = await Store.create(body);
  await logAudit({ req, action: 'Created store', actionType: 'create', entityType: 'store',
    entityId: s._id, entityLabel: s.name, after: plain(s) });
  return s;
}

export async function update(id, body, req) {
  const s = await find(id);
  const before = plain(s);
  Object.assign(s, body);
  await s.save();
  await logAudit({ req, action: 'Updated store', actionType: 'update', entityType: 'store',
    entityId: s._id, entityLabel: s.name, before, after: plain(s) });
  return s;
}

export async function setStatus(id, status, req) {
  if (!['active', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const s = await find(id);
  const before = { status: s.status };
  s.status = status;
  await s.save();
  await logAudit({ req, action: `Store ${status}`, actionType: 'update', entityType: 'store',
    entityId: s._id, entityLabel: s.name, before, after: { status } });
  return s;
}

export async function bulkStatus(ids, status, req) {
  if (!['active', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const r = await Store.updateMany({ _id: { $in: ids } }, { status });
  await logAudit({ req, action: `Bulk store ${status}`, actionType: 'update', entityType: 'store',
    entityId: ids.join(','), summary: `${r.modifiedCount} stores`, after: { status } });
  return { count: r.modifiedCount };
}

// Delete nahi: sirf tab jab koi task ya submission nahi
export async function remove(id, req) {
  const s = await find(id);
  const used = (await Task.exists({ store: id })) || (await TaskSubmission.exists({ store: id }));
  if (used) throw ApiError.conflict('Store is in use. Deactivate it instead.', 'IN_USE');
  await s.deleteOne();
  await logAudit({ req, action: 'Deleted store', actionType: 'delete', entityType: 'store',
    entityId: id, entityLabel: s.name, before: plain(s) });
  return { success: true };
}