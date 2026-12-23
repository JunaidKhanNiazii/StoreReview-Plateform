import { AuditLog } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';

const DAY = 86400000;
const MASK = ['password', 'token', 'secret'];
function mask(o) {
  if (!o || typeof o !== 'object') return o;
  const c = JSON.parse(JSON.stringify(o));
  const walk = (x) => { for (const k of Object.keys(x)) {
    if (MASK.some((m) => k.toLowerCase().includes(m))) x[k] = '***';
    else if (x[k] && typeof x[k] === 'object') walk(x[k]);
  } };
  walk(c);
  return c;
}

export async function list(f) {
  const q = {};
  if (f.actionType) q.actionType = f.actionType;
  if (f.entityType) q.entityType = f.entityType;
  if (f.admin) q.who = f.admin;
  if (f.dateFrom || f.dateTo) {
    q.createdAt = {};
    if (f.dateFrom) q.createdAt.$gte = new Date(f.dateFrom);
    if (f.dateTo) q.createdAt.$lte = new Date(new Date(f.dateTo).getTime() + DAY - 1);
  }
  if (f.search) {
    const rx = new RegExp(f.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    q.$or = [{ action: rx }, { entityLabel: rx }, { summary: rx }, { entityId: rx }];
  }
  const [rows, total, admins] = await Promise.all([
    AuditLog.find(q).sort({ createdAt: f.sortDir === 'asc' ? 1 : -1 }).skip((f.page - 1) * f.limit).limit(f.limit),
    AuditLog.countDocuments(q),
    AuditLog.distinct('who'),
  ]);
  return {
    rows: rows.map((r) => ({ ...r.toJSON(), before: undefined, after: undefined })),
    total, page: f.page, pageCount: Math.ceil(total / f.limit), admins,
  };
}

export async function detail(id) {
  const a = await AuditLog.findById(id);
  if (!a) throw ApiError.notFound('Audit entry not found', 'AUDIT_NOT_FOUND');
  const o = a.toJSON();
  return { ...o, before: mask(o.before), after: mask(o.after) };
}