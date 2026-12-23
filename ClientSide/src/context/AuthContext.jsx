import { createContext, useEffect, useMemo, useState } from 'react'
import authApi from '../api/auth.api.js'

const AuthContext = createContext(null)

const TOKEN_KEY = 'sr_token'
const REFRESH_KEY = 'sr_refresh'
const USER_KEY = 'sr_user'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY)
    const savedUser = localStorage.getItem(USER_KEY)
    if (savedToken && savedUser) {
      setToken(savedToken)
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        setUser(null)
      }
      // Real mode: server se taza user (emailVerified wagera)
      if (!USE_MOCK) {
        authApi
          .me()
          .then((fresh) => {
            localStorage.setItem(USER_KEY, JSON.stringify(fresh))
            setUser(fresh)
          })
          .catch(() => { })
          .finally(() => setLoading(false))
        return
      }
    }
    setLoading(false)
  }, [])

  const persist = (newToken, newRefresh, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    if (newRefresh) localStorage.setItem(REFRESH_KEY, newRefresh)
    localStorage.setItem(USER_KEY, JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  const login = async ({ email, password }) => {
    const { token: t, refreshToken, user: u } = await authApi.login({ email, password })
    persist(t, refreshToken, u)
    return u
  }

  // Register ke baad seedha login (verify baad mein Profile se)
  const register = async (payload) => {
    const { token: t, refreshToken, user: u } = await authApi.register(payload)
    persist(t, refreshToken, u)
    return u
  }

  const updateUser = (updates) => {
    setUser((current) => {
      const nextUser = { ...current, ...updates }
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
      return nextUser
    })
  }

  const logout = async () => {
    await authApi.logout()
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      token,
      role: user?.role || null,
      isAuthenticated: Boolean(token),
      loading,
      login,
      register,
      updateUser,
      logout,
    }),
    [user, token, loading],
  )

  // Doosri tab mein login/logout badle to yahan bhi sync karo
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== TOKEN_KEY && e.key !== USER_KEY) return
      const t = localStorage.getItem(TOKEN_KEY)
      const u = localStorage.getItem(USER_KEY)
      if (!t || !u) {
        setToken(null)
        setUser(null)
        return
      }
      try {
        setToken(t)
        setUser(JSON.parse(u))
        // Role badal gaya ho (admin <-> user) to sahi jagah bhejo
        window.location.reload()
      } catch {
        setUser(null)
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext