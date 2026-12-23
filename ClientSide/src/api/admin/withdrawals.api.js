import api from '../axios.js'

const msg = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  return err
}

// Backend row -> page ka purana shape
const map = (w) => ({
  id: w.id,
  requestId: w.requestNo,
  requestedAt: w.requestedAt || w.createdAt,
  user: { id: w.user?.id, name: w.user?.name || '', email: w.user?.email || '' },
  amount: w.amount,
  method: w.methodName,
  accountTitle: w.accountTitle,
  accountNumber: w.accountNumber || '',
  status: w.status, // pending | completed | rejected
  adminTransactionId: w.adminTransactionId,
  proof: w.proofUrl,
  note: w.note,
  rejectReason: w.rejectReason,
  reviewedAt: w.reviewedAt,
  paidAt: w.paidAt,
  flags: [],
  currentBalance: 0,
  lifetimeEarnings: 0,
  heldAmount: w.status === 'pending' ? w.amount : 0,
  recentForUser: [],
})

export const withdrawalsApi = {
  list: async () => {
    const { data } = await api.get('/admin/withdrawals', { params: { status: 'all', limit: 100 } })
    return (data.rows || []).map(map)
  },

  get: async (id) => {
    const rows = await withdrawalsApi.list()
    return rows.find((r) => r.id === id) || null
  },

  // proof: File ho to pehle upload, string URL ho to seedha
  markPaid: async (id, { transactionId, proof, note }) => {
    try {
      let proofUrl = proof
      if (proof instanceof Blob) {
        const form = new FormData()
        form.append('file', proof)
        const up = await api.post('/admin/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } })
        proofUrl = up.data.url
      }
      const { data } = await api.post(`/admin/withdrawals/${id}/mark-paid`, { transactionId, proofUrl, note: note || '' })
      return data
    } catch (e) {
      throw msg(e, 'Unable to mark as paid')
    }
  },

  reject: async (id, reason) => {
    try {
      const { data } = await api.post(`/admin/withdrawals/${id}/reject`, { reason })
      return data
    } catch (e) {
      throw msg(e, 'Unable to reject')
    }
  },

  pendingCount: async () => {
    const { data } = await api.get('/admin/pending-counts')
    return { count: data.withdrawals, oldestAt: null }
  },

  auditLog: async () => [],
}

export default withdrawalsApi