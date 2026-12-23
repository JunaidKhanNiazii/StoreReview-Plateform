import api from '../axios.js'

const msg = (e, fallback) => {
  const d = e?.response?.data
  const err = new Error(d?.message || fallback)
  err.code = d?.code
  return err
}

const map = (r) => ({
  id: r.id,
  createdAt: r.createdAt,
  referrer: { id: r.referrer?.id, name: r.referrer?.name || '', package: r.ruleSnapshot?.packageName || '' },
  newUser: {
    id: r.newUser?.id, name: r.newUser?.name || '', email: r.newUser?.email || '',
    emailVerified: Boolean(r.newUser?.emailVerified), ip: r.newUser?.signupIp || r.newUserIp, device: r.newUserDevice,
  },
  referrerIp: r.referrerIp,
  referrerDevice: r.referrerDevice,
  level: r.level,
  commission: r.commission,
  rule: { level: r.ruleSnapshot?.level, package: r.ruleSnapshot?.packageName, amount: r.ruleSnapshot?.amount, date: r.ruleSnapshot?.ruleDate },
  chain: (r.chain || []).map((c) => ({ level: c.level, name: c.name })),
  status: r.status, // pending | awaiting_approval | credited | rejected
  rejectReason: r.rejectReason,
  reviewedAt: r.reviewedAt,
  flags: [],
  signupsSameIp24h: 0,
})

export const referralsApi = {
  list: async () => {
    const { data } = await api.get('/admin/referrals', { params: { status: 'all', limit: 100 } })
    return (data.rows || []).map(map)
  },
  getSettings: async () => ({ autoApproveClean: false, requireEmailVerification: true, levels: 3 }),
  approve: async (id) => {
    try { return (await api.post(`/admin/referrals/${id}/approve`)).data } catch (e) { throw msg(e, 'Unable to approve') }
  },
  reject: async (id, reason) => {
    try { return (await api.post(`/admin/referrals/${id}/reject`, { reason })).data } catch (e) { throw msg(e, 'Unable to reject') }
  },
  bulkApprove: async (ids) => (await api.post('/admin/referrals/bulk-approve', { ids })).data,
  bulkReject: async (ids, reason) => (await api.post('/admin/referrals/bulk-reject', { ids, reason })).data,
  pendingCount: async () => {
    const { data } = await api.get('/admin/pending-counts')
    return { count: data.referralApprovals, oldestAt: null }
  },
  auditLog: async () => [],
}

export default referralsApi