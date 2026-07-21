// Utilidades de formato compartidas.

export function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('es-MX')
}

export function estadoLabel(estado) {
  const map = {
    RECIBIDO: 'Recibido',
    REGISTRADO: 'Registrado',
    EN_RUTA: 'En ruta',
    ENTREGADO: 'Entregado',
    DEVUELTO: 'Devuelto',
    ARCHIVADO: 'Archivado',
  }
  return map[estado] ?? estado
}
