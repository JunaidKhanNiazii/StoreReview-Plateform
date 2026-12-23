import bcrypt from 'bcryptjs';
import { User, AdminSession, AuditLog } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { logAudit } from '../audit.service.js';

export async function getAccount(user) {
  return {
    ...user.toJSON(),
    lastLogin: { at: user.lastLoginAt, ip: user.lastLoginIp },
  };
}

export async function updateAccount(user, { name, phone, avatar }, req) {
  const before = { name: user.name, phone: user.phone };
  const u = await User.findByIdAndUpdate(
    user._id,
    { name, phone: phone ?? user.phone, ...(avatar !== undefined ? { avatar } : {}) },
    { returnDocument: 'after' }
  );
  await logAudit({ req, action: 'Updated own profile', actionType: 'update', entityType: 'admin',
    entityId: u._id, entityLabel: u.email, before, after: { name: u.name, phone: u.phone } });
  return u;
}

export async function changePassword(user, sessionId, { current, next }, req) {
  const u = await User.findById(user._id).select('+passwordHash');
  if (!(await bcrypt.compare(current, u.passwordHash))) {
    throw ApiError.badRequest('Current password is incorrect', 'WRONG_PASSWORD');
  }
  if (current === next) throw ApiError.badRequest('New password must be different', 'SAME_PASSWORD');
  u.passwordHash = await bcrypt.hash(next, 12);
  await u.save();
  // Baqi sab sessions logout, current rahe
  const q = { user: u._id };
  if (sessionId) q._id = { $ne: sessionId };
  await AdminSession.updateMany(q, { revoked: true });
  // Password ki value audit mein nahi
  await logAudit({ req, action: 'Changed own password', actionType: 'update', entityType: 'admin',
    entityId: u._id, entityLabel: u.email, summary: 'Other sessions logged out' });
  return { changed: true, otherSessionsLoggedOut: true };
}

export async function getSessions(user, sessionId) {
  const rows = await AdminSession.find({ user: user._id, revoked: false, expiresAt: { $gt: new Date() } })
    .sort({ lastActiveAt: -1 });
  return rows.map((s) => ({
    id: s.id, device: s.device, ip: s.ip, lastActiveAt: s.lastActiveAt,
    current: sessionId ? String(s._id) === String(sessionId) : false,
  }));
}

export async function logoutOthers(user, sessionId, req) {
  const q = { user: user._id, revoked: false };
  if (sessionId) q._id = { $ne: sessionId };
  const r = await AdminSession.updateMany(q, { revoked: true });
  await logAudit({ req, action: 'Logged out other sessions', actionType: 'update', entityType: 'admin',
    entityId: user._id, entityLabel: user.email, summary: `${r.modifiedCount} sessions` });
  return { loggedOut: true, count: r.modifiedCount };
}

export async function myActivity(user) {
  const rows = await AuditLog.find({ admin: user._id }).sort({ createdAt: -1 }).limit(10)
    .select('action entityType entityLabel createdAt');
  return rows.map((r) => ({ id: r.id, action: r.action, entity: r.entityLabel || r.entityType, createdAt: r.createdAt }));
}