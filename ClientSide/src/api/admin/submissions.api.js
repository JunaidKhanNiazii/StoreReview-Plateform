import api from '../axios.js'

const msg = (e, fallback) => {
  const d = e?.response?.data
  const err = new Error(d?.message || fallback)
  err.code = d?.code
  return err
}

const map = (s) => ({
  id: s.id,
  createdAt: s.createdAt,
  user: { id: s.user?.id, name: s.user?.name || '', email: s.user?.email || '' },
  store: { id: s.store, name: s.storeSnapshot?.name || '', platformName: s.storeSnapshot?.platformName || '' },
  taskType: s.taskType,
  rating: s.rating,
  reviewText: s.reviewText || '',
  payment: s.payment,
  bonus: s.bonus,
  total: s.total,
  status: s.status,
  rejectReason: s.rejectReason,
  reviewedAt: s.reviewedAt,
  session: {
    startedAt: s.evidence?.startedAt,
    timeSpentSeconds: s.evidence?.timeSpentSeconds,
    videoWatchedPercent: s.evidence?.videoWatchedPercent,
    linkOpenedAt: s.evidence?.linkOpenedAt,
    timeAwaySeconds: s.evidence?.timeAwaySeconds,
    checks: s.evidence?.checks || [],
  },
  ip: s.ip,
  flags: s.flags || [],
  ruleSnapshot: {},
})

export const submissionsApi = {
  list: async () => {
    const { data } = await api.get('/admin/task-submissions', { params: { status: 'all', limit: 100 } })
    return (data.rows || []).map(map)
  },
  get: async (id) => (await submissionsApi.list()).find((r) => r.id === id) || null,
  approve: async (id) => {
    try { return (await api.post(`/admin/task-submissions/${id}/approve`)).data } catch (e) { throw msg(e, 'Unable to approve') }
  },
  reject: async (id, reason) => {
    try { return (await api.post(`/admin/task-submissions/${id}/reject`, { reason })).data } catch (e) { throw msg(e, 'Unable to reject') }
  },
  bulkApprove: async (ids) => (await api.post('/admin/task-submissions/bulk-approve', { ids })).data,
  bulkReject: async (ids, reason) => (await api.post('/admin/task-submissions/bulk-reject', { ids, reason })).data,
  pendingCount: async () => {
    const { data } = await api.get('/admin/pending-counts')
    return { count: data.taskSubmissions, oldestAt: null }
  },
  auditLog: async () => [],
}

export default submissionsApi