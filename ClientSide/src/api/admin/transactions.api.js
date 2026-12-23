import api from '../axios.js'
import { clean, call } from './_util.js'

export let auditLog = []

const map = (t) => ({
  ...t,
  userId: t.user?.id || t.userId || t.user,
  userName: t.user?.name || t.userName || '',
  userEmail: t.user?.email || t.userEmail || '',
  date: t.createdAt || t.date,
  reference: t.reference ? String(t.reference) : '',
  reversed: t.status === 'reversed',
})

export const transactionsApi = {
  listTransactions: async (filters = {}, page = { page: 1, pageSize: 15 }) => {
    const sortKey = filters.sortKey === 'amount' ? 'amount' : 'createdAt'
    const data = await call(
      api.get('/admin/transactions', {
        params: clean({
          search: filters.search, type: filters.type, direction: filters.direction, status: filters.status,
          amountMin: filters.amountMin, amountMax: filters.amountMax,
          dateFrom: filters.dateFrom, dateTo: filters.dateTo,
          sortKey, sortDir: filters.sortDir || 'desc', page: page.page, limit: page.pageSize,
        }),
      }),
      'Unable to load transactions',
    )
    return { ...data, rows: (data.rows || []).map(map) }
  },
  getTransaction: async (id) => {
    const t = await call(api.get(`/admin/transactions/${id}`), 'Unable to load transaction')
    return t ? map(t) : null
  },
  createReversal: (id, reason) => call(api.post(`/admin/transactions/${id}/reversal`, { reason }), 'Unable to reverse'),
  auditLog: async () => [],
}

export default transactionsApi