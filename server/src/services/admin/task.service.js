import { Task, Store, TaskSubmission } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { logAudit } from '../audit.service.js';

const plain = (d) => JSON.parse(JSON.stringify(d));
const find = async (id) => {
  const t = await Task.findById(id).populate({ path: 'store', select: 'name platform', populate: { path: 'platform', select: 'name' } });
  if (!t) throw ApiError.notFound('Task not found', 'TASK_NOT_FOUND');
  return t;
};

export async function list({ search, platform, store, type, status }) {
  const q = {};
  if (store) q.store = store;
  if (type) q.type = type;
  if (status) q.status = status;
  if (platform) {
    const ids = await Store.find({ platform }).distinct('_id');
    q.store = store ? store : { $in: ids };
  }
  if (search) q.title = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return Task.find(q)
    .populate({ path: 'store', select: 'name platform', populate: { path: 'platform', select: 'name' } })
    .sort({ createdAt: -1 });
}

export const get = find;

async function assertStore(id) {
  const s = await Store.findById(id);
  if (!s) throw ApiError.badRequest('Store not found', 'STORE_NOT_FOUND');
}

export async function create(body, req) {
  await assertStore(body.store);
  const t = await Task.create(body);
  await logAudit({ req, action: 'Created task', actionType: 'create', entityType: 'task',
    entityId: t._id, entityLabel: t.title, after: plain(t) });
  return t;
}

export async function update(id, body, req) {
  const t = await find(id);
  await assertStore(body.store);
  const before = plain(t);
  // Type badalne par purana content saaf
  const next = { imageUrls: [], videoUrl: undefined, videoDuration: undefined, linkUrl: undefined, linkTitle: undefined, ...body };
  t.set(next);
  await t.save();
  await logAudit({ req, action: 'Updated task', actionType: 'update', entityType: 'task',
    entityId: t._id, entityLabel: t.title, before, after: plain(t),
    summary: 'Applies to new submissions only' });
  return t;
}

export async function duplicate(id, req) {
  const src = await Task.findById(id);
  if (!src) throw ApiError.notFound('Task not found', 'TASK_NOT_FOUND');
  const obj = src.toObject();
  delete obj._id; delete obj.createdAt; delete obj.updatedAt; delete obj.__v;
  const t = await Task.create({ ...obj, title: `${obj.title} (Copy)`, status: 'draft' });
  await logAudit({ req, action: 'Duplicated task', actionType: 'create', entityType: 'task',
    entityId: t._id, entityLabel: t.title, summary: `From ${id}` });
  return t;
}

export async function setStatus(id, status, req) {
  if (!['draft', 'active', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const t = await find(id);
  const before = { status: t.status };
  t.status = status;
  await t.save();
  await logAudit({ req, action: `Task ${status}`, actionType: 'update', entityType: 'task',
    entityId: t._id, entityLabel: t.title, before, after: { status } });
  return t;
}

export async function bulkStatus(ids, status, req) {
  if (!['draft', 'active', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const r = await Task.updateMany({ _id: { $in: ids } }, { status });
  await logAudit({ req, action: `Bulk task ${status}`, actionType: 'update', entityType: 'task',
    entityId: ids.join(','), summary: `${r.modifiedCount} tasks`, after: { status } });
  return { count: r.modifiedCount };
}

export async function pendingCount(id) {
  return TaskSubmission.countDocuments({ task: id, status: 'pending' });
}