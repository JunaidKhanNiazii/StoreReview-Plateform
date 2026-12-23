import api from '../axios.js'
import { clean, call } from './_util.js'

export const ACTION_TYPES = ['create', 'update', 'approve', 'reject', 'delete', 'login', 'adjust']

export const classifyAction = (action = '') => {
  const l = action.toLowerCase()
  if (l.includes('login')) return 'login'
  if (l.includes('cred') || l.includes('debit') || l.includes('adjust') || l.includes('reset')) return 'adjust'
  if (l.includes('block') || l.includes('deactiv') || l.includes('revoke') || l.includes('reject') || l.includes('reverse')) return 'reject'
  if (l.includes('approv') || l.includes('unblock') || l.includes('activ')) return 'approve'
  if (l.includes('delete')) return 'delete'
  if (l.startsWith('created') || l.includes('create')) return 'create'
  return 'update'
}

export const ENTITY_TYPES = [
  { value: 'all', label: 'All entities' },
  { value: 'package', label: 'Packages' },
  { value: 'platform', label: 'Platforms' },
  { value: 'store', label: 'Stores' },
  { value: 'task', label: 'Tasks' },
  { value: 'bonus', label: 'Bonuses' },
  { value: 'referral_rule', label: 'Referral rules' },
  { value: 'referral', label: 'Referral approvals' },
  { value: 'settings', label: 'Settings' },
  { value: 'payment_method', label: 'Payment methods' },
  { value: 'withdrawal', label: 'Withdrawals' },
  { value: 'user', label: 'Users' },
  { value: 'ticket', label: 'Tickets' },
  { value: 'transaction', label: 'Transactions' },
  { value: 'task_submission', label: 'Submissions' },
  { value: 'package_request', label: 'Package requests' },
]

const map = (e) => ({
  ...e,
  entity: e.entityLabel || e.entityId || '',
  summary: [e.action, e.entityLabel || e.summary].filter(Boolean).join(' · '),
  actionType: e.actionType || classifyAction(e.action),
})

export const auditApi = {
  listAudit: async (filters = {}, page = { page: 1, pageSize: 15 }) => {
    const data = await call(
      api.get('/admin/audit-logs', {
        params: clean({
          search: filters.search,
          actionType: filters.actionType,
          entityType: filters.entityType,
          admin: filters.adminUser,
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          sortDir: filters.sortDir || 'desc',
          page: page.page,
          limit: page.pageSize,
        }),
      }),
      'Unable to load audit log',
    )
    return { ...data, rows: (data.rows || []).map(map) }
  },
  getAudit: async (id) => map(await call(api.get(`/admin/audit-logs/${id}`), 'Unable to load entry')),
}

export default auditApi