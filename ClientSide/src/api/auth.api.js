import api from './axios.js'
import { delay, mockUser, mockAdmin } from './mockData.js'
import { assertLoginAllowed } from './admin/users.api.js'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const authApi = {
  login: async ({ email, password }) => {
    if (USE_MOCK) {
      await delay(500)
      const isAdmin = email?.toLowerCase() === 'admin@test.com'
      if (!isAdmin) assertLoginAllowed(email)
      const user = isAdmin ? mockAdmin : mockUser
      return { token: 'mock-jwt-' + user.id, refreshToken: 'mock-refresh', user }
    }
    const { data } = await api.post('/auth/login', { email, password })
    return data // { token, refreshToken, user }
  },

  register: async ({ name, email, password, phone, referralCode }) => {
    if (USE_MOCK) {
      await delay(600)
      const user = { ...mockUser, id: 'usr_new', name, email, phone: phone || '', role: 'user', referralCode: referralCode || null }
      return { token: 'mock-jwt-' + user.id, refreshToken: 'mock-refresh', user }
    }
    const { data } = await api.post('/auth/register', {
      name,
      email,
      password,
      phone: phone || '',
      referralCode: (referralCode || '').trim(),
    })
    return data // { token, refreshToken, user }
  },

  // Login ke baad Profile se: email par code bhejna
  sendVerification: async () => {
    if (USE_MOCK) {
      await delay(400)
      return { sent: true }
    }
    const { data } = await api.post('/auth/send-verification')
    return data
  },

  // Login ke baad: sirf code (email token se pehchana jata hai)
  verifyEmail: async ({ code }) => {
    if (USE_MOCK) {
      await delay(500)
      return { verified: true }
    }
    const { data } = await api.post('/auth/verify-email', { code })
    return data
  },

  forgotPassword: async ({ email }) => {
    if (USE_MOCK) {
      await delay(400)
      return { sent: true }
    }
    const { data } = await api.post('/auth/forgot-password', { email })
    return data
  },

  resetPassword: async ({ token, password }) => {
    if (USE_MOCK) {
      await delay(500)
      return { reset: true }
    }
    const { data } = await api.post('/auth/reset-password', { token, password })
    return data
  },

  logout: async () => {
    if (USE_MOCK) return { success: true }
    const refreshToken = localStorage.getItem('sr_refresh')
    try {
      await api.post('/auth/logout', { refreshToken })
    } catch {
      /* session pehle hi khatam ho to koi masla nahi */
    }
    return { success: true }
  },

  me: async () => {
    if (USE_MOCK) {
      await delay(200)
      return mockUser
    }
    const { data } = await api.get('/auth/me')
    return data
  },
}

// Purane naam ke liye (agar kahin use ho raha ho)
authApi.resendVerification = authApi.sendVerification

export default authApi