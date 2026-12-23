import { Package, Platform, UserPackage } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { logAudit } from '../audit.service.js';

const find = async (Model, id, label) => {
  const d = await Model.findById(id);
  if (!d) throw ApiError.notFound(`${label} not found`, `${label.toUpperCase()}_NOT_FOUND`);
  return d;
};
const plain = (d) => JSON.parse(JSON.stringify(d));

/* ---------- Packages ---------- */
export async function listPackages() {
  const pkgs = await Package.find().sort({ displayOrder: 1, investment: 1 });
  const counts = await UserPackage.aggregate([
    { $match: { status: 'active' } }, { $group: { _id: '$package', n: { $sum: 1 } } },
  ]);
  const m = new Map(counts.map((c) => [String(c._id), c.n]));
  return pkgs.map((p) => ({ ...p.toJSON(), activeUsers: m.get(String(p._id)) || 0 }));
}

export const getPackage = (id) => find(Package, id, 'Package');

export async function createPackage(body, req) {
  if (await Package.exists({ name: body.name })) throw ApiError.conflict('Package name already exists', 'DUPLICATE');
  const p = await Package.create(body);
  await logAudit({ req, action: 'Created package', actionType: 'create', entityType: 'package',
    entityId: p._id, entityLabel: p.name, after: plain(p) });
  return p;
}

export async function updatePackage(id, body, req) {
  const p = await find(Package, id, 'Package');
  const before = plain(p);
  Object.assign(p, body);
  await p.save();
  await logAudit({ req, action: 'Updated package', actionType: 'update', entityType: 'package',
    entityId: p._id, entityLabel: p.name, before, after: plain(p) });
  return p;
}

export async function setPackageStatus(id, status, req) {
  if (!['active', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const p = await find(Package, id, 'Package');
  const before = { status: p.status };
  p.status = status;
  await p.save();
  await logAudit({ req, action: `Package ${status}`, actionType: 'update', entityType: 'package',
    entityId: p._id, entityLabel: p.name, before, after: { status } });
  return p;
}

/* ---------- Platforms ---------- */
export async function listPlatforms() {
  return Platform.find().sort({ order: 1 });
}
export const getPlatform = (id) => find(Platform, id, 'Platform');

export async function createPlatform(body, req) {
  if (await Platform.exists({ name: body.name })) throw ApiError.conflict('Platform name already exists', 'DUPLICATE');
  const p = await Platform.create(body);
  await logAudit({ req, action: 'Created platform', actionType: 'create', entityType: 'platform',
    entityId: p._id, entityLabel: p.name, after: plain(p) });
  return p;
}

export async function updatePlatform(id, body, req) {
  const p = await find(Platform, id, 'Platform');
  const before = plain(p);
  Object.assign(p, body);
  await p.save();
  await logAudit({ req, action: 'Updated platform', actionType: 'update', entityType: 'platform',
    entityId: p._id, entityLabel: p.name, before, after: plain(p) });
  return p;
}

export async function setPlatformStatus(id, status, req) {
  if (!['active', 'coming_soon', 'inactive'].includes(status)) throw ApiError.badRequest('Invalid status', 'INVALID_STATUS');
  const p = await find(Platform, id, 'Platform');
  const before = { status: p.status };
  p.status = status;
  await p.save();
  await logAudit({ req, action: `Platform ${status}`, actionType: 'update', entityType: 'platform',
    entityId: p._id, entityLabel: p.name, before, after: { status } });
  return p;
}

export async function reorderPlatform(id, direction, req) {
  const all = await Platform.find().sort({ order: 1, createdAt: 1 });
  const i = all.findIndex((p) => String(p._id) === String(id));
  if (i < 0) throw ApiError.notFound('Platform not found', 'PLATFORM_NOT_FOUND');
  const j = direction === 'up' ? i - 1 : i + 1;
  if (j >= 0 && j < all.length) [all[i], all[j]] = [all[j], all[i]];
  await Promise.all(all.map((p, k) => Platform.updateOne({ _id: p._id }, { order: k + 1 })));
  await logAudit({ req, action: 'Reordered platforms', actionType: 'update', entityType: 'platform', entityId: id });
  return Platform.find().sort({ order: 1 });
}