import { AuditLog } from '../models/index.js';

const SENSITIVE = ['password', 'passwordHash', 'token', 'secret'];
function clean(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const o = JSON.parse(JSON.stringify(obj));
  const walk = (x) => {
    for (const k of Object.keys(x)) {
      if (SENSITIVE.some((s) => k.toLowerCase().includes(s.toLowerCase()))) x[k] = '***';
      else if (x[k] && typeof x[k] === 'object') walk(x[k]);
    }
  };
  walk(o);
  return o;
}

export async function logAudit({ req, action, actionType, entityType, entityId, entityLabel, summary, before, after }) {
  try {
    await AuditLog.create({
      admin: req?.user?._id,
      who: req?.user?.name || 'System',
      action,
      actionType,
      entityType,
      entityId: String(entityId),
      entityLabel,
      summary,
      before: clean(before),
      after: clean(after),
      ip: req?.ip,
    });
  } catch (e) {
    console.error('Audit log failed:', e.message);
  }
}