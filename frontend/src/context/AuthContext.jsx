import { createContext, useContext, useMemo, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)
const TOKEN_STORAGE_KEY = 'quizify.accessToken'
const USER_STORAGE_KEY = 'quizify.user'

function readSavedSession() {
  const token = sessionStorage.getItem(TOKEN_STORAGE_KEY)
  let user = null

  try {
    user = JSON.parse(sessionStorage.getItem(USER_STORAGE_KEY) || 'null')
  } catch {
    sessionStorage.removeItem(USER_STORAGE_KEY)
  }

  if (!token || !user || typeof user !== 'object') {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    sessionStorage.removeItem(USER_STORAGE_KEY)
    return { token: null, user: null }
  }

  api.defaults.headers.common.Authorization = `Bearer ${token}`
  return { token, user }
}

const savedSession = readSavedSession()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(savedSession.user)
  const [token, setToken] = useState(savedSession.token)
  const [loading, setLoading] = useState(false)

  const saveAuthData = (authData) => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, authData.accessToken)
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authData.user))
    api.defaults.headers.common.Authorization = `Bearer ${authData.accessToken}`
    setUser(authData.user)
    setToken(authData.accessToken)
  }

  const login = async (credentials) => {
    setLoading(true)
    try {
      const response = await api.post('/auth/login', credentials)
      const authData = response.data.data
      saveAuthData(authData)
      return authData
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    try {
      const response = await api.post('/auth/register', payload)
      const authData = response.data.data
      saveAuthData(authData)
      return authData
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    sessionStorage.removeItem(USER_STORAGE_KEY)
    delete api.defaults.headers.common.Authorization
    setUser(null)
    setToken(null)
  }

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
