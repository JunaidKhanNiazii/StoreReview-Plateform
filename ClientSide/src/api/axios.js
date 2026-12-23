import axios from 'axios'

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
})

const clearAuth = () => {
  localStorage.removeItem('sr_token')
  localStorage.removeItem('sr_refresh')
  localStorage.removeItem('sr_user')
}

const goLogin = () => {
  clearAuth()
  const p = window.location.pathname
  if (!p.startsWith('/login') && !p.startsWith('/register')) window.location.href = '/login'
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sr_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshing = null
const refreshToken = () => {
  if (!refreshing) {
    const rt = localStorage.getItem('sr_refresh')
    if (!rt) return Promise.reject(new Error('no refresh token'))
    // plain axios: interceptor ka loop na bane
    refreshing = axios
      .post(`${baseURL}/auth/refresh`, { refreshToken: rt })
      .then(({ data }) => {
        localStorage.setItem('sr_token', data.token)
        localStorage.setItem('sr_refresh', data.refreshToken)
        return data.token
      })
      .finally(() => { refreshing = null })
  }
  return refreshing
}

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const res = error?.response
    const original = error.config
    const code = res?.data?.code

    if (res?.status === 401 && code === 'TOKEN_EXPIRED' && original && !original._retry) {
      original._retry = true
      try {
        const token = await refreshToken()
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch {
        goLogin()
        return Promise.reject(error)
      }
    }

    if (res?.status === 401 && ['SESSION_REVOKED', 'NO_TOKEN', 'NO_USER', 'REFRESH_EXPIRED', 'REFRESH_INVALID'].includes(code)) {
      goLogin()
    }
    if (res?.status === 403 && code === 'ACCOUNT_BLOCKED' && !window.location.pathname.startsWith('/login')) {
      goLogin()
    }
    if (res?.status === 503 && code === 'MAINTENANCE') {
      window.dispatchEvent(new CustomEvent('maintenance', { detail: res.data.message }))
    }
    return Promise.reject(error)
  },
)

export default api