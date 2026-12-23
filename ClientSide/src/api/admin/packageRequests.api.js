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
  user: { id: r.user?.id, name: r.user?.name || '', email: r.user?.email || '', currentPackageId: null },
  requestedPackage: {
    id: r.package,
    name: r.packageSnapshot?.name || '',
    investment: r.packageSnapshot?.investment || 0,
    durationDays: r.packageSnapshot?.durationDays || 30,
  },
  currentPackage: r.currentPackageSnapshot?.name
    ? { id: null, name: r.currentPackageSnapshot.name, investment: r.currentPackageSnapshot.investment }
    : null,
  isUpgrade: r.isUpgrade,
  amountToPay: r.amountToPay,
  method: { id: r.method, name: r.methodName },
  transactionId: r.transactionId,
  senderNumber: r.senderNumber,
  screenshot: r.screenshotUrl,
  status: r.status, // pending | approved | rejected | cancelled
  reviewedAt: r.reviewedAt,
  rejectReason: r.rejectReason,
})

export const packageRequestsApi = {
  list: async () => {
    const { data } = await api.get('/admin/package-requests', { params: { status: 'all', limit: 100 } })
    return (data.rows || []).map(map)
  },
  get: async (id) => (await packageRequestsApi.list()).find((r) => r.id === id) || null,
  approve: async (id) => {
    try {
      const { data } = await api.post(`/admin/package-requests/${id}/approve`)
      return { ...data, activatedPackage: { expiryDate: data.expiryDate } }
    } catch (e) { throw msg(e, 'Unable to approve') }
  },
  reject: async (id, reason) => {
    try { return (await api.post(`/admin/package-requests/${id}/reject`, { reason })).data }
    catch (e) { throw msg(e, 'Unable to reject') }
  },
  pendingCount: async () => {
    const { data } = await api.get('/admin/pending-counts')
    return { count: data.packageRequests, oldestAt: null }
  },
  auditLog: async () => [],
}

export default packageRequestsApi