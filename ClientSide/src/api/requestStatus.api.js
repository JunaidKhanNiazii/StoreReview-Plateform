import api from './axios.js'

export const requestStatusApi = {
  getRequestStatus: async (type, id) => {
    try {
      const url = type === 'withdrawal' ? `/wallet/withdrawals/${id}` : `/packages/requests/${id}`
      const { data } = await api.get(url)
      return data // { id, type, status, submittedAt, amount, packageName, packageId, rejectReason }
    } catch (e) {
      if (e?.response?.status === 404) return null
      throw e
    }
  },

  getApprovalTime: async () => {
    try {
      const { data } = await api.get('/public/settings')
      return data.approvalTimeText || '24 Hours'
    } catch {
      return '24 Hours'
    }
  },

  cancelRequest: async (type, id) => {
    const url = type === 'withdrawal' ? `/wallet/withdrawals/${id}/cancel` : `/packages/requests/${id}/cancel`
    const { data } = await api.post(url)
    return data
  },

  getApprovalTimeText: async () => {
    try {
      const { data } = await api.get('/public/settings')
      return data.approvalTimeText || '24 Hours'
    } catch {
      return '24 Hours'
    }
  },

}

export default requestStatusApi