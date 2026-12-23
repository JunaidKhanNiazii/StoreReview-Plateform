import { SupportTicket, CannedReply } from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { notify } from '../notification.service.js';
import { logAudit } from '../audit.service.js';

const DAY = 86400000;
const find = async (id) => {
  const t = await SupportTicket.findById(id).populate('user', 'name email').populate('assignedAdmin', 'name');
  if (!t) throw ApiError.notFound('Ticket not found', 'TICKET_NOT_FOUND');
  return t;
};
const row = (t) => ({
  id: t.id, ticketNo: t.ticketNo, subject: t.subject, category: t.category, status: t.status,
  createdAt: t.createdAt, lastReplyAt: t.lastReplyAt, lastReplyBy: t.lastReplyBy,
  user: t.user, assignedAdmin: t.assignedAdmin,
  overdue: t.status === 'open' && Date.now() - new Date(t.createdAt).getTime() > DAY,
});

export async function list(f) {
  const q = {};
  if (f.tab !== 'all') q.status = f.tab;
  if (f.category) q.category = f.category;
  if (f.assigned === 'unassigned') q.assignedAdmin = null;
  if (f.assigned === 'me') q.assignedAdmin = f.adminId;
  if (f.dateFrom || f.dateTo) {
    q.createdAt = {};
    if (f.dateFrom) q.createdAt.$gte = new Date(f.dateFrom);
    if (f.dateTo) q.createdAt.$lte = new Date(new Date(f.dateTo).getTime() + DAY - 1);
  }
  if (f.search) {
    const rx = new RegExp(f.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    q.$or = [{ ticketNo: rx }, { subject: rx }];
  }
  const [rows, total, agg] = await Promise.all([
    SupportTicket.find(q).populate('user', 'name email').populate('assignedAdmin', 'name')
      .sort({ updatedAt: -1 }).skip((f.page - 1) * f.limit).limit(f.limit),
    SupportTicket.countDocuments(q),
    SupportTicket.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  const counts = { all: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 };
  for (const a of agg) { counts[a._id] = a.n; counts.all += a.n; }
  return { rows: rows.map(row), total, page: f.page, pageCount: Math.ceil(total / f.limit), counts };
}

export async function detail(id) {
  const t = await find(id);
  return { ...row(t), reference: t.reference, messages: t.messages, internalNotes: t.internalNotes };
}

export async function reply(admin, id, { message, image, resolve }, req) {
  const t = await find(id);
  if (t.status === 'closed') throw ApiError.badRequest('This ticket is closed. Change its status first.', 'TICKET_CLOSED');
  t.messages.push({ sender: 'admin', author: admin._id, text: message, image: image || null });
  t.lastReplyBy = 'admin';
  t.lastReplyAt = new Date();
  t.status = resolve ? 'resolved' : 'in_progress';
  if (!t.assignedAdmin) t.assignedAdmin = admin._id;
  await t.save();
  await notify({ userId: t.user._id, type: 'ticket_reply', title: 'Support replied',
    message: `Support replied to your ticket ${t.ticketNo}.`, ticketId: t._id });
  await logAudit({ req, action: resolve ? 'Replied and resolved ticket' : 'Replied to ticket', actionType: 'update',
    entityType: 'ticket', entityId: t._id, entityLabel: t.ticketNo });
  return detail(id);
}

export async function setStatus(admin, id, status, req) {
  const t = await find(id);
  const before = { status: t.status };
  t.status = status;
  await t.save();
  await logAudit({ req, action: `Ticket ${status}`, actionType: 'update', entityType: 'ticket',
    entityId: t._id, entityLabel: t.ticketNo, before, after: { status } });
  return detail(id);
}

export async function assignToMe(admin, id, req) {
  const t = await find(id);
  t.assignedAdmin = admin._id;
  await t.save();
  await logAudit({ req, action: 'Assigned ticket', actionType: 'update', entityType: 'ticket',
    entityId: t._id, entityLabel: t.ticketNo, after: { assignedTo: admin.name } });
  return detail(id);
}

export async function addNote(admin, id, note, req) {
  const t = await find(id);
  t.internalNotes.push({ author: admin._id, authorName: admin.name, text: note });
  await t.save();
  await logAudit({ req, action: 'Added internal note', actionType: 'update', entityType: 'ticket',
    entityId: t._id, entityLabel: t.ticketNo });
  return detail(id);
}

/* Canned replies */
export const listCanned = () => CannedReply.find().sort({ title: 1 });
export async function saveCanned(id, body, req) {
  let c;
  if (id) {
    c = await CannedReply.findByIdAndUpdate(id, body, { returnDocument: 'after' });
    if (!c) throw ApiError.notFound('Canned reply not found', 'CANNED_NOT_FOUND');
  } else {
    c = await CannedReply.create(body);
  }
  await logAudit({ req, action: id ? 'Updated canned reply' : 'Created canned reply', actionType: id ? 'update' : 'create',
    entityType: 'canned_reply', entityId: c._id, entityLabel: c.title });
  return c;
}
export async function removeCanned(id, req) {
  const c = await CannedReply.findByIdAndDelete(id);
  if (!c) throw ApiError.notFound('Canned reply not found', 'CANNED_NOT_FOUND');
  await logAudit({ req, action: 'Deleted canned reply', actionType: 'delete', entityType: 'canned_reply',
    entityId: id, entityLabel: c.title });
  return { success: true };
}