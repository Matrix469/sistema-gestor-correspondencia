import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/**
 * Guard de defensa en profundidad: permite el acceso solo si el usuario
 * tiene al menos uno de los roles indicados. El backend valida con
 * @PreAuthorize (fuente de verdad); esto es UX/seguridad adicional.
 * Si no tiene el rol, redirige al inicio (que a su vez lo lleva a su sección).
 */
export default function RequireRole({ roles, children }) {
  const { hasRole } = useAuth()
  const permitido = roles.some((r) => hasRole(r))
  if (!permitido) return <Navigate to="/" replace />
  return children
}
