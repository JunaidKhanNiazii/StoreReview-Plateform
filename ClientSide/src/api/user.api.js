import api from './axios.js'

const msg = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  err.response = e?.response
  return err
}

export const userApi = {
  getProfile: async () => {
    const { data } = await api.get('/user/profile')
    return data
  },

  updateProfile: async (payload) => {
    try {
      const body = { name: payload.name, phone: payload.phone ?? '' }
      if (payload.avatar === null || (typeof payload.avatar === 'string' && payload.avatar.startsWith('http'))) {
        body.avatar = payload.avatar
      }
      const { data } = await api.put('/user/profile', body)
      return data
    } catch (e) {
      throw msg(e, 'Unable to update profile')
    }
  },

  // Email par 6 digit code bhejta hai
  resendVerification: async () => {
    try {
      const { data } = await api.post('/auth/send-verification')
      return data
    } catch (e) {
      throw msg(e, 'Unable to send code')
    }
  },

  verifyEmail: async (code) => {
    try {
      const { data } = await api.post('/auth/verify-email', { code })
      return data
    } catch (e) {
      throw msg(e, 'Unable to verify email')
    }
  },

  changePassword: async ({ currentPassword, newPassword }) => {
    try {
      const { data } = await api.post('/user/change-password', { currentPassword, newPassword })
      return data
    } catch (e) {
      throw msg(e, 'Unable to change password')
    }
  },

  getNotifications: async () => {
    const { data } = await api.get('/notifications')
    return data.notifications || []
  },

  markNotificationRead: async (id) => {
    const { data } = await api.post(`/notifications/${id}/read`)
    return data
  },
}

export default userApi