/**
 * context/AuthContext.jsx
 * Contexto global de autenticación — almacena el token JWT y los datos del usuario.
 */
import { createContext, useContext, useState, useCallback } from 'react'
import { cmsApi } from '../api/config'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Leer el token guardado en localStorage al arrancar
  const [token, setToken]   = useState(() => localStorage.getItem('cms_token') || null)
  const [user,  setUser]    = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cms_user') || 'null')
    } catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  // Iniciar sesión: llama a POST /api/v1/auth/login
  const login = useCallback(async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const res = await cmsApi.post('/api/v1/auth/login', { email, password })
      const { access_token } = res.data
      localStorage.setItem('cms_token', access_token)

      // Decodificar el payload del JWT (sin verificar — solo para mostrar info)
      const payload = JSON.parse(atob(access_token.split('.')[1]))
      const userData = { email: email || payload.sub, rol: payload.rol }
      localStorage.setItem('cms_user', JSON.stringify(userData))

      setToken(access_token)
      setUser(userData)
      return { ok: true }
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Credenciales incorrectas'
      setError(msg)
      return { ok: false, message: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  // Cerrar sesión
  const logout = useCallback(() => {
    localStorage.removeItem('cms_token')
    localStorage.removeItem('cms_user')
    setToken(null)
    setUser(null)
  }, [])

  const isAuthenticated = Boolean(token)
  const isAdmin         = user?.rol === 'ADMIN'

  return (
    <AuthContext.Provider value={{ token, user, loading, error, isAuthenticated, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook conveniente
export const useAuth = () => useContext(AuthContext)
