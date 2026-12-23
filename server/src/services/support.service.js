import { SupportTicket } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { generateTicketNo } from '../utils/generateCode.js';
import { getSection } from './settings.service.js';

const OPEN = ['open', 'in_progress'];

const view = (t) => ({
  id: t.id, ticketNo: t.ticketNo, category: t.category, subject: t.subject, reference: t.reference,
  status: t.status, createdAt: t.createdAt, lastReplyAt: t.lastReplyAt,
  messages: t.messages.map((m) => ({ id: m.id, sender: m.sender, text: m.text, image: m.image, createdAt: m.createdAt })),
});

export async function getSettings() {
  const s = await getSection('support');
  return {
    whatsappUrl: s.whatsappUrl, botimUrl: s.botimUrl, maxOpenTickets: s.maxOpenTickets,
    supportHours: s.supportHours, responseTime: s.responseTime,
  };
}

export async function list(user) {
  const rows = await SupportTicket.find({ user: user._id }).sort({ updatedAt: -1 });
  return rows.map((t) => ({ ...view(t), messages: undefined }));
}

export async function create(user, b) {
  const s = await getSection('support');
  const openCount = await SupportTicket.countDocuments({ user: user._id, status: { $in: OPEN } });
  if (openCount >= s.maxOpenTickets) {
    throw ApiError.badRequest(
      `You already have ${openCount} open tickets. Please wait for a reply.`, 'TOO_MANY_OPEN_TICKETS'
    );
  }
  const t = await SupportTicket.create({
    ticketNo: generateTicketNo(), user: user._id, category: b.category, subject: b.subject,
    reference: b.reference || '', lastReplyBy: 'user', lastReplyAt: new Date(),
    messages: [{ sender: 'user', author: user._id, text: b.message, image: b.screenshot || null }],
  });
  return view(t);
}

async function mine(user, id) {
  const t = await SupportTicket.findOne({ _id: id, user: user._id });
  if (!t) throw ApiError.notFound('Ticket not found', 'TICKET_NOT_FOUND');
  return t;
}

export async function get(user, id) { return view(await mine(user, id)); }

export async function reply(user, id, b) {
  const t = await mine(user, id);
  if (t.status === 'closed') throw ApiError.badRequest('This ticket is closed', 'TICKET_CLOSED');
  t.messages.push({ sender: 'user', author: user._id, text: b.message, image: b.screenshot || null });
  t.status = 'open';
  t.lastReplyBy = 'user';
  t.lastReplyAt = new Date();
  await t.save();
  return view(t);
}

export async function close(user, id) {
  const t = await mine(user, id);
  t.status = 'closed';
  await t.save();
  return view(t);
}