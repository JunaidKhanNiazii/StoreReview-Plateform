import api from './axios.js'

const msg = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  err.response = e?.response
  return err
}

const mapWithdrawal = (w) => ({
  id: w.id,
  requestId: w.requestNo,
  amount: w.amount,
  status: w.status, // pending | completed | rejected
  method: w.methodName,
  methodName: w.methodName,
  accountTitle: w.accountTitle,
  accountNumber: w.accountNumber,
  requestedAt: w.requestedAt || w.createdAt,
  requestedDate: w.requestedAt || w.createdAt,
  createdAt: w.requestedAt || w.createdAt,
  adminTransactionId: w.adminTransactionId,
  adminTxnId: w.adminTransactionId,
  proof: w.proofUrl,
  proofImage: w.proofUrl,
  rejectReason: w.rejectReason,
  paidAt: w.paidAt,
})

const mapTx = (t) => ({
  id: t.id,
  type: t.type,
  direction: t.direction,
  amount: t.amount,
  status: t.status,
  date: t.createdAt,
  createdAt: t.createdAt,
  reason: t.reason,
})

export const walletApi = {
  get: async () => {
    const [{ data: w }, wd, bonuses] = await Promise.all([
      api.get('/wallet'),
      api.get('/wallet/withdrawals', { params: { limit: 50 } }).then((r) => r.data).catch(() => ({ rows: [] })),
      api.get('/bonuses').then((r) => r.data).catch(() => ({ active: [] })),
    ])
    return {
      ...w,
      approvedPayments: w.approvedTaskPayments,
      pendingPayments: w.pendingTaskPayments,
      paymentRules: w.rules,
      packageExpiry: w.activePackage?.expiryDate || null,
      activeBonuses: (bonuses.active || []).map((b) => ({
        id: b.id, name: b.name, amount: b.amount, daysLeft: b.daysLeft, expired: false,
      })),
      recentTransactions: (w.recentTransactions || []).map(mapTx),
      withdrawals: (wd.rows || []).map(mapWithdrawal),
    }
  },

  // Wallet page isi naam se withdrawal history mangta hai
  getTransactions: async () => {
    const { data } = await api.get('/wallet/withdrawals', { params: { limit: 50 } })
    return (data.rows || []).map(mapWithdrawal)
  },

  // Asli ledger (transactions page ke liye)
  getLedger: async (params = {}) => {
    const { data } = await api.get('/wallet/transactions', { params })
    return (data.rows || []).map(mapTx)
  },

  requestWithdrawal: async ({ amount, paymentMethodId, method, accountTitle, accountNumber }) => {
    try {
      // 1) payment method ki id
      const { data: methods } = await api.get('/payment/methods')
      const m =
        methods.find((x) => x.id === paymentMethodId) ||
        methods.find((x) => x.name?.toLowerCase() === String(method || '').toLowerCase())
      if (!m) throw Object.assign(new Error('Payment method not available'), { code: 'METHOD_UNAVAILABLE' })

      // 2) user ka saved account dhoondo ya banao
      const number = String(accountNumber || '').replace(/\D/g, '')
      const { data: accounts } = await api.get('/payment/accounts')
      let acc = accounts.find((a) => String(a.method) === String(m.id) && a.accountNumber === number)
      if (!acc) {
        const res = await api.post('/payment/accounts', {
          methodId: m.id, accountTitle, accountNumber: number,
        })
        acc = res.data
      }

      // 3) withdrawal
      const { data } = await api.post('/wallet/withdrawals', { amount, accountId: acc.id })
      return { ...data, amount, method: m.name, accountTitle, accountNumber: number }
    } catch (e) {
      if (e?.response) throw msg(e, 'Unable to submit withdrawal')
      throw e
    }
  },

  cancelWithdrawal: async (id) => {
    try {
      const { data } = await api.post(`/wallet/withdrawals/${id}/cancel`)
      return data
    } catch (e) {
      throw msg(e, 'Unable to cancel request')
    }
  },

  getPaymentMethods: async () => {
    const { data } = await api.get('/payment/methods')
    return data
  },

  addPaymentMethod: async (payload) => {
    const { data } = await api.post('/payment/accounts', payload)
    return data
  },
}

export default walletApi