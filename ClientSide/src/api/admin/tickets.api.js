import api from '../axios.js'
import { clean, call } from './_util.js'

export let auditLog = []

const enrich = (t) => ({
  ...t,
  user: { package: '-', balance: 0, pendingWithdrawals: 0, recentTransactions: 0, ...(t.user || {}) },
  assignedAdmin: t.assignedAdmin || null,
  lastReply: t.lastReplyAt ? { sender: t.lastReplyBy, createdAt: t.lastReplyAt } : null,
  messages: (t.messages || []).map((m) => ({ ...m, id: m.id || m._id })),
  internalNotes: (t.internalNotes || []).map((n) => ({ ...n, id: n.id || n._id, author: n.authorName || n.author })),
})

export const ticketsApi = {
  list: async (filters = {}, page = { page: 1, pageSize: 15 }) => {
    const assigned = ['me', 'unassigned'].includes(filters.assignedTo) ? filters.assignedTo : undefined
    const d = await call(
      api.get('/admin/tickets', {
        params: clean({
          tab: filters.tab, search: filters.search, category: filters.category, assigned,
          dateFrom: filters.dateFrom, dateTo: filters.dateTo, page: page.page, limit: page.pageSize,
        }),
      }),
      'Unable to load tickets',
    )
    return { ...d, rows: (d.rows || []).map(enrich) }
  },
  get: async (id) => enrich(await call(api.get(`/admin/tickets/${id}`), 'Unable to load ticket')),
  setStatus: async (id, status) => enrich(await call(api.patch(`/admin/tickets/${id}/status`, { status }), 'Unable to change status')),
  assignToMe: async (id) => enrich(await call(api.post(`/admin/tickets/${id}/assign`), 'Unable to assign')),
  reply: async (id, { message, image, resolve = false }) =>
    enrich(await call(api.post(`/admin/tickets/${id}/reply`, { message, image: image || null, resolve }), 'Unable to send reply')),
  addInternalNote: async (id, note) => enrich(await call(api.post(`/admin/tickets/${id}/notes`, { note }), 'Unable to add note')),
  cannedReplies: () => call(api.get('/admin/tickets/canned-replies'), 'Unable to load replies'),
  saveCannedReply: (p) =>
    p.id
      ? call(api.put(`/admin/tickets/canned-replies/${p.id}`, { title: p.title, body: p.body }), 'Unable to save')
      : call(api.post('/admin/tickets/canned-replies', { title: p.title, body: p.body }), 'Unable to save'),
  deleteCannedReply: (id) => call(api.delete(`/admin/tickets/canned-replies/${id}`), 'Unable to delete'),
  adminTeam: () => [],
  auditLog: async () => [],
}

export default ticketsApi