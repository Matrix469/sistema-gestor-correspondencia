import { useState, useCallback } from 'react'

// Hook de autenticación (esqueleto). TODO: integrar con AuthService del backend.
export function useAuth() {
  const [user, setUser] = useState(null)

  const login = useCallback(async (credentials) => {
    // TODO: POST /auth/login y almacenar token.
    setUser(credentials.username)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setUser(null)
  }, [])

  return { user, login, logout }
}
