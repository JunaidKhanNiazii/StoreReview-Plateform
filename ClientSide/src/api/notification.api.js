import api from './axios.js'

export const notificationApi = {
  getNotifications: async ({ filter = 'all', page = 1 } = {}) => {
    const { data } = await api.get('/notifications', { params: { filter, page } })
    return data
  },
  markRead: async (id) => {
    const { data } = await api.post(`/notifications/${id}/read`)
    return data
  },
  markAllRead: async () => {
    const { data } = await api.post('/notifications/read-all')
    return data
  },
  remove: async (id) => {
    const { data } = await api.delete(`/notifications/${id}`)
    return data
  },
  getUnreadCount: async () => {
    const { data } = await api.get('/notifications/unread-count')
    return data.count ?? 0
  },
}

export default notificationApi