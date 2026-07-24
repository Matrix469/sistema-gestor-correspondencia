import axios from 'axios'

// Cliente Axios base para todos los módulos (mapeo 1:1 con el backend).
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor: adjunta el JWT si existe.
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de respuesta: traduce 401/403 a mensajes claros y accionables.
// El backend (stateless + @PreAuthorize) responde 403 sin un "message" útil cuando el
// rol no corresponde; aquí lo sustituimos para que el usuario entienda qué pasó.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      error.response.data = { message: 'Tu sesión expiró. Cierra sesión y vuelve a ingresar.' }
    } else if (status === 403) {
      error.response.data = { message: 'Tu rol actual no tiene permiso para realizar esta acción.' }
    }
    return Promise.reject(error)
  }
)

export default apiClient
