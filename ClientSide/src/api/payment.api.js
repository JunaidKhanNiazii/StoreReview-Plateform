import api from './axios.js'

const msg = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  err.response = e?.response
  return err
}

// Backend: method ObjectId string hai; frontend methodId mangta hai
const mapAccount = (a) => ({
  ...a,
  methodId: String(a.method?.id || a.method),
})

export const paymentApi = {
  getMethods: async () => {
    const { data } = await api.get('/payment/methods')
    return data
  },

  getUserAccounts: async () => {
    const { data } = await api.get('/payment/accounts')
    return data.map(mapAccount)
  },

  // account.id ho to update, warna naya
  saveUserAccount: async (account) => {
    try {
      const body = {
        methodId: account.methodId,
        accountTitle: account.accountTitle,
        accountNumber: String(account.accountNumber || '').replace(/\D/g, ''),
        isDefault: Boolean(account.isDefault),
      }
      const { data } = account.id
        ? await api.put(`/payment/accounts/${account.id}`, body)
        : await api.post('/payment/accounts', body)
      return mapAccount(data)
    } catch (e) {
      throw msg(e, 'Unable to save account')
    }
  },

  deleteUserAccount: async (id) => {
    try {
      const { data } = await api.delete(`/payment/accounts/${id}`)
      return data
    } catch (e) {
      throw msg(e, 'Unable to delete account')
    }
  },

  setDefault: async (id) => {
    const { data } = await api.post(`/payment/accounts/${id}/default`)
    return mapAccount(data)
  },
}

export default paymentApi