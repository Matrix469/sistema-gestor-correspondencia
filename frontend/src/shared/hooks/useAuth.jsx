import { createContext, useCallback, useContext, useState } from 'react'
import apiClient from '../services/apiClient'

const AuthContext = createContext(null)

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

/** Proveedor de estado de autenticación global (token + usuario en localStorage). */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  /** POST /auth/login → guarda token + user y actualiza el estado. */
  const login = useCallback(async ({ username, password }) => {
    const { data } = await apiClient.post('/auth/login', { username, password })
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [])

  /** Logout stateless: notifica al backend (auditoría) y SIEMPRE descarta el token. */
  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout')
    } catch {
      // stateless: si el backend no responde, igual descartamos la sesión en el cliente
    }
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  /** PUT /users/me → actualiza perfil/contraseña del usuario en sesión y actualiza el estado local. */
  const updateProfile = useCallback(async (profileData) => {
    const { data } = await apiClient.put('/users/me', profileData)
    localStorage.setItem(USER_KEY, JSON.stringify(data))
    setUser(data)
    return data
  }, [])

  /** ¿El usuario actual tiene el rol indicado? (utilidad para el menú por rol). */
  const hasRole = useCallback(
    (codigo) => Boolean(user?.roles?.some((r) => r.codigo === codigo)),
    [user],
  )

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, hasRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
