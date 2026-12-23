import api from '../axios.js'
import { clean, call } from './_util.js'

export let auditLog = []
// auth.api.js (mock branch) yeh import karta hai, isliye rakha hai
export const assertLoginAllowed = () => {}

const mapUser = (u) => ({
  ...u,
  joinedAt: u.joinedAt || u.createdAt,
  lastLogin: u.lastLogin || u.lastLoginAt,
  lastIp: u.lastIp || u.lastLoginIp,
  balance: u.balance ?? u.wallet?.balance ?? 0,
})

export const usersApi = {
  list: async (filters = {}, page = { page: 1, pageSize: 12 }) => {
    const data = await call(
      api.get('/admin/users', { params: clean({ search: filters.search, tab: filters.tab, page: page.page, limit: page.pageSize }) }),
      'Unable to load users',
    )
    return { ...data, rows: (data.rows || []).map(mapUser) }
  },
  get: async (id) => mapUser(await call(api.get(`/admin/users/${id}`), 'Unable to load user')),
  block: (id, reason) => call(api.post(`/admin/users/${id}/block`, { reason }), 'Unable to block'),
  unblock: (id) => call(api.post(`/admin/users/${id}/unblock`), 'Unable to unblock'),
  verifyEmail: (id) => call(api.post(`/admin/users/${id}/verify-email`), 'Unable to verify'),
  resetPassword: (id) => call(api.post(`/admin/users/${id}/reset-password`), 'Unable to reset password'),
  adjustBalance: (id, { direction, amount, reason }) =>
    call(api.post(`/admin/users/${id}/adjust-balance`, { direction, amount: Number(amount), reason }), 'Unable to adjust balance'),
  auditLog: async () => [],
}

export default usersApi