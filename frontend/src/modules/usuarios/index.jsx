import { useState, useEffect } from 'react'
import apiClient from '../../shared/services/apiClient'
import ConfirmDialog from '../../shared/components/ConfirmDialog'

// ── DEFINICIÓN DE ROLES CON COLORES E INFORMACIÓN DEL PROTOTIPO INSTITUCIONAL ──
const ROLE_DEFS = [
  {
    codigo: 'R1',
    nombre: 'Administrador',
    descripcion: 'Acceso total al sistema y configuraciones.',
    badgeBg: '#EBF5FF',
    badgeColor: '#0A3A6B',
    badgeBorder: '#A5C8FF',
  },
  {
    codigo: 'R2',
    nombre: 'Coordinador de Archivos',
    descripcion: 'Puede modificar catálogo, series, subseries y registros.',
    badgeBg: '#F0FDF4',
    badgeColor: '#14532D',
    badgeBorder: '#BBF7D0',
  },
  {
    codigo: 'R3',
    nombre: 'Supervisor UC',
    descripcion: 'Supervisa envíos, asigna rutas y revisa auditoría.',
    badgeBg: '#FFFBEB',
    badgeColor: '#92400E',
    badgeBorder: '#FDE68A',
  },
  {
    codigo: 'R4',
    nombre: 'Personal UC',
    descripcion: 'Registro de entrada/salida, impresión de acuses y ventanilla.',
    badgeBg: '#FFF7ED',
    badgeColor: '#9A3412',
    badgeBorder: '#FED7AA',
  },
  {
    codigo: 'R5',
    nombre: 'Personal de Área',
    descripcion: 'Recepción de correspondencia y consulta de bandeja.',
    badgeBg: '#F3F4F6',
    badgeColor: '#374151',
    badgeBorder: '#D1D5DB',
  },
]

function getInitials(name, username) {
  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    return parts[0].substring(0, 2).toUpperCase()
  }
  if (username) return username.substring(0, 2).toUpperCase()
  return 'US'
}

function RoleBadge({ codigo }) {
  const def = ROLE_DEFS.find((r) => r.codigo === codigo) || {
    nombre: codigo,
    badgeBg: '#F3F4F6',
    badgeColor: '#374151',
    badgeBorder: '#D1D5DB',
  }
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border"
      style={{
        backgroundColor: def.badgeBg,
        color: def.badgeColor,
        borderColor: def.badgeBorder,
      }}
    >
      {def.codigo} {def.nombre}
    </span>
  )
}

const emptyToggles = () => ({ R1: false, R2: false, R3: false, R4: false, R5: false })
const emptyNewUser = () => ({ username: '', password: '', email: '', firstName: '', lastName: '', phone: '' })

// ── COMPONENTE PRINCIPAL (HU05 — GESTIÓN DE ROLES DE USUARIO Y ÁREAS) ──
export default function UsuariosPage() {
  const [users, setUsers] = useState([])
  const [areasList, setAreasList] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Búsqueda y filtrado
  const [searchTerm, setSearchTerm] = useState('')

  // Panel lateral: 'EDIT' | 'CREATE' | null
  const [panelMode, setPanelMode] = useState('CREATE')
  const [selectedId, setSelectedId] = useState(null)
  const [roleToggles, setRoleToggles] = useState(emptyToggles())
  const [editAreaIds, setEditAreaIds] = useState([])

  // Formulario nuevo usuario
  const [newUser, setNewUser] = useState(emptyNewUser())
  const [newUserRoles, setNewUserRoles] = useState(emptyToggles())
  const [newUserAreaIds, setNewUserAreaIds] = useState([])

  // Confirmación de acciones (deshabilitar/habilitar usuario)
  const [confirmTarget, setConfirmTarget] = useState(null)

  // Paginación simple
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  const showSuccess = (msg) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3500)
  }

  const fetchUsers = async () => {
    setLoading(true)
    setError('')
    try {
      const [uRes, aRes] = await Promise.allSettled([
        apiClient.get('/users'),
        apiClient.get('/catalogo/areas'),
      ])
      if (uRes.status === 'fulfilled') setUsers(uRes.value.data || [])
      if (aRes.status === 'fulfilled') setAreasList(aRes.value.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo cargar la lista de usuarios.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const selectedUser = users.find((u) => u.id === selectedId) || null

  const handleSelectUser = (u) => {
    setSelectedId(u.id)
    setPanelMode('EDIT')
    const toggles = emptyToggles()
    ;(u.roles || []).forEach((r) => {
      if (toggles[r.codigo] !== undefined) toggles[r.codigo] = true
    })
    setRoleToggles(toggles)
    setEditAreaIds((u.areas || []).map((a) => a.id))
    setError('')
  }

  const handleOpenCreateMode = () => {
    setSelectedId(null)
    setPanelMode('CREATE')
    setError('')
  }

  const handleSaveRoles = async () => {
    if (!selectedUser) return
    const roles = Object.entries(roleToggles)
      .filter(([, v]) => v)
      .map(([k]) => k)

    if (roles.length === 0) {
      setError('El usuario debe tener al menos un rol asignado.')
      return
    }
    if (roles.includes('R5') && editAreaIds.length === 0) {
      setError('Para el rol Personal de Área (R5), asigna al menos un área.')
      return
    }

    setError('')
    try {
      await apiClient.put(`/users/${selectedUser.id}/roles`, {
        roles,
        areaIds: roles.includes('R5') ? editAreaIds : [],
      })
      showSuccess(`Roles y áreas de "${selectedUser.username}" actualizados correctamente.`)
      await fetchUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al actualizar los roles y áreas.')
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    const roles = Object.entries(newUserRoles)
      .filter(([, v]) => v)
      .map(([k]) => k)

    if (roles.length === 0) {
      setError('Selecciona al menos un rol para el nuevo usuario.')
      return
    }
    if (roles.includes('R5') && newUserAreaIds.length === 0) {
      setError('Para el rol Personal de Área (R5), selecciona al menos un área asignada.')
      return
    }

    setError('')
    try {
      await apiClient.post('/users', {
        ...newUser,
        roles,
        areaIds: roles.includes('R5') ? newUserAreaIds : [],
      })
      showSuccess('Nuevo usuario creado exitosamente con sus áreas asignadas.')
      setNewUser(emptyNewUser())
      setNewUserRoles(emptyToggles())
      setNewUserAreaIds([])
      await fetchUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear el usuario.')
    }
  }

  // Habilitar/deshabilitar (soft-delete vía status INACTIVE/ACTIVE).
  const handleToggleEstado = async (u) => {
    const nuevo = u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await apiClient.patch(`/users/${u.id}/estado`, { status: nuevo })
      showSuccess(`Usuario "${u.username}" ${nuevo === 'ACTIVE' ? 'habilitado' : 'deshabilitado'}.`)
      await fetchUsers()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cambiar el estado del usuario.')
    }
  }

  // Filtrado de usuarios en tiempo real
  const filteredUsers = users.filter((u) => {
    const q = searchTerm.toLowerCase().trim()
    if (!q) return true
    return (
      (u.username || '').toLowerCase().includes(q) ||
      (u.nombreCompleto || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    )
  })

  // Paginación
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const toggleNewUserArea = (areaId) => {
    setNewUserAreaIds((prev) =>
      prev.includes(areaId) ? prev.filter((id) => id !== areaId) : [...prev, areaId]
    )
  }

  const toggleEditUserArea = (areaId) => {
    setEditAreaIds((prev) =>
      prev.includes(areaId) ? prev.filter((id) => id !== areaId) : [...prev, areaId]
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-container-max mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-on-surface">Gestión de Roles y Áreas de Usuario</h2>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Asigna permisos de acceso y vincula el personal de área a sus unidades organizacionales.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3 py-2 border border-outline-variant rounded-lg text-sm font-medium text-on-surface bg-surface-container-lowest hover:bg-surface-container-low transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">
              {loading ? 'hourglass_top' : 'refresh'}
            </span>
            Actualizar
          </button>
          <button
            onClick={handleOpenCreateMode}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              panelMode === 'CREATE'
                ? 'bg-secondary text-white shadow-sm'
                : 'bg-primary-container text-on-primary hover:opacity-90'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            Invitar Usuario
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}
        >
          <span className="material-symbols-outlined shrink-0 text-error" style={{ fontSize: '18px' }}>
            error
          </span>
          <p>{error}</p>
        </div>
      )}
      {successMsg && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm border"
          style={{ backgroundColor: '#F0FDF4', color: '#14532D', borderColor: '#BBF7D0' }}
        >
          <span
            className="material-symbols-outlined shrink-0"
            style={{ fontSize: '18px', color: '#16a34a', fontVariationSettings: '"FILL" 1' }}
          >
            check_circle
          </span>
          <p>{successMsg}</p>
        </div>
      )}

      {/* BENTO GRID LAYOUT FOR CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* DATA TABLE (Spans 2 columns on large screens) */}
        <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] flex flex-col overflow-hidden min-h-[600px]">
          {/* Table Toolbar */}
          <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-surface-bright">
            <h3 className="text-base font-semibold text-on-surface">Usuarios Activos</h3>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value)
                    setCurrentPage(1)
                  }}
                  placeholder="Buscar usuario, correo..."
                  className="w-full pl-9 pr-3 py-1.5 bg-surface-container-lowest border border-outline-variant rounded-lg text-sm text-on-surface placeholder-on-surface-variant focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="flex-1 overflow-x-auto">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-on-surface-variant">
                <div
                  className="w-7 h-7 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
                />
                <span className="text-sm">Cargando usuarios...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-on-surface-variant">
                <span className="material-symbols-outlined text-[48px] opacity-35">person_search</span>
                <p className="text-sm">No se encontraron usuarios.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead className="bg-surface-container-low border-b border-outline-variant sticky top-0 z-10">
                  <tr>
                    <th className="p-4 font-label-sm text-label-sm text-on-surface-variant w-[220px]">
                      Usuario / Nombre
                    </th>
                    <th className="p-4 font-label-sm text-label-sm text-on-surface-variant">Correo</th>
                    <th className="p-4 font-label-sm text-label-sm text-on-surface-variant">Roles</th>
                    <th className="p-4 font-label-sm text-label-sm text-on-surface-variant">Áreas Asignadas</th>
                    <th className="p-4 font-label-sm text-label-sm text-on-surface-variant text-right w-[90px]">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant bg-surface-container-lowest">
                  {paginatedUsers.map((u) => {
                    const isSelected = selectedId === u.id && panelMode === 'EDIT'
                    const initials = getInitials(u.nombreCompleto, u.username)
                    return (
                      <tr
                        key={u.id}
                        onClick={() => handleSelectUser(u)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-secondary-fixed/20' : 'hover:bg-surface-container-low'
                        } ${u.status !== 'ACTIVE' ? 'opacity-50' : ''}`}
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                                isSelected
                                  ? 'bg-primary-container text-on-primary'
                                  : 'bg-surface-variant text-on-surface-variant'
                              }`}
                            >
                              {initials}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <p className="text-sm font-semibold text-on-surface truncate">{u.username}</p>
                              <p className="text-xs text-on-surface-variant truncate">{u.nombreCompleto || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-on-surface-variant truncate">{u.email || '—'}</td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1.5">
                            {(u.roles || []).length > 0 ? (
                              u.roles.map((r) => <RoleBadge key={r.codigo} codigo={r.codigo} />)
                            ) : (
                              <span className="text-xs text-on-surface-variant">Sin roles</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {(u.areas || []).length > 0 ? (
                              u.areas.map((a) => (
                                <span
                                  key={a.id}
                                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FBF0DD] text-[#B8791E]"
                                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                                >
                                  {a.codigo}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-on-surface-variant">Sin área</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleSelectUser(u)
                              }}
                              className={`p-2 rounded-lg transition-colors ${
                                isSelected
                                  ? 'text-secondary bg-secondary-fixed/30 border border-secondary/20'
                                  : 'text-on-surface-variant hover:bg-surface-container-highest border border-transparent hover:border-outline-variant'
                              }`}
                              title="Editar roles y áreas"
                            >
                              <span className="material-symbols-outlined text-[20px]">manage_accounts</span>
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setConfirmTarget(u) }}
                              className={`p-2 rounded-lg border transition-colors ${
                                u.status === 'ACTIVE'
                                  ? 'text-error border-transparent hover:bg-error-container/40 hover:border-error/30'
                                  : 'text-on-surface-variant border-outline-variant hover:bg-surface-container-low'
                              }`}
                              title={u.status === 'ACTIVE' ? 'Deshabilitar usuario' : 'Habilitar usuario'}
                            >
                              <span className="material-symbols-outlined text-[20px]">
                                {u.status === 'ACTIVE' ? 'person_cancel' : 'person_check'}
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-outline-variant bg-surface-bright flex items-center justify-between mt-auto">
            <p className="text-xs text-on-surface-variant">
              Mostrando {filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} a{' '}
              {Math.min(currentPage * itemsPerPage, filteredUsers.length)} de {filteredUsers.length} resultados
            </p>
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                className="px-3 py-1 text-xs border border-outline-variant rounded bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-1 text-xs rounded border transition-colors ${
                    currentPage === pageNum
                      ? 'border-primary text-primary font-bold bg-primary-fixed/20'
                      : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                className="px-3 py-1 text-xs border border-outline-variant rounded bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>

        {/* EDIT / CREATE ROLE SIDE PANEL (Spans 1 column in Bento) */}
        <div className="lg:col-span-1 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] flex flex-col min-h-[600px] sticky top-6">
          {panelMode === 'EDIT' && selectedUser ? (
            <>
              {/* Panel Header */}
              <div className="p-4 border-b border-outline-variant bg-surface-bright flex justify-between items-center">
                <h3 className="text-base font-semibold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">edit_document</span>
                  Editar Roles y Áreas
                </h3>
                <button
                  onClick={() => setPanelMode('CREATE')}
                  className="text-on-surface-variant hover:text-on-surface p-1 rounded-full hover:bg-surface-container-high transition-colors"
                  title="Cerrar edición"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              {/* User Summary Card */}
              <div className="p-4 bg-surface-container-low border-b border-outline-variant">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-sm font-bold shrink-0">
                    {getInitials(selectedUser.nombreCompleto, selectedUser.username)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-on-surface truncate">
                        {selectedUser.nombreCompleto || selectedUser.username}
                      </p>
                      <span
                        className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border shrink-0"
                        style={
                          selectedUser.status === 'ACTIVE'
                            ? { backgroundColor: '#F0FDF4', color: '#15803d', borderColor: '#BBF7D0' }
                            : { backgroundColor: '#FEF2F2', color: '#B91C1C', borderColor: '#FECACA' }
                        }
                      >
                        {selectedUser.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant font-mono truncate">
                      @{selectedUser.username} • {selectedUser.email || 'Sin correo'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Roles & Areas Checkboxes Form */}
              <div className="p-4 flex-1 overflow-y-auto space-y-5">
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                      Roles Disponibles
                    </label>
                    <span className="text-[10px] text-error font-medium flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">info</span>
                      Mínimo un rol
                    </span>
                  </div>

                  <div className="space-y-2">
                    {ROLE_DEFS.map((r) => {
                      const checked = !!roleToggles[r.codigo]
                      return (
                        <label
                          key={r.codigo}
                          className={`flex items-start p-3 border rounded-xl cursor-pointer transition-all ${
                            checked
                              ? 'border-secondary/40 bg-secondary-fixed/10 shadow-xs'
                              : 'border-outline-variant hover:bg-surface-container-low'
                          }`}
                        >
                          <div className="flex items-center h-5 mt-0.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setRoleToggles((t) => ({ ...t, [r.codigo]: e.target.checked }))
                              }
                              className="w-4 h-4 rounded text-primary border-outline focus:ring-secondary focus:ring-2 accent-[#002449] cursor-pointer"
                            />
                          </div>
                          <div className="ml-3 flex-1">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-semibold text-on-surface">{r.nombre}</span>
                              <span
                                className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border"
                                style={{
                                  backgroundColor: r.badgeBg,
                                  color: r.badgeColor,
                                  borderColor: r.badgeBorder,
                                }}
                              >
                                {r.codigo}
                              </span>
                            </div>
                            <p className="text-xs text-on-surface-variant mt-1 leading-snug">{r.descripcion}</p>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                </div>

                {/* Sección de Áreas para R5 */}
                {roleToggles.R5 && (
                  <div className="space-y-2 pt-2 border-t border-dashed border-outline-variant">
                    <label className="text-xs font-semibold text-[#B8791E] uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">domain</span>
                      Áreas Asignadas (Personal de Área R5) <span className="text-red-500">*</span>
                    </label>
                    <p className="text-xs text-on-surface-variant">
                      Selecciona las áreas de las cuales este usuario recibirá correspondencia en su bandeja.
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {areasList.map((a) => {
                        const checked = editAreaIds.includes(a.id)
                        return (
                          <label
                            key={a.id}
                            className={`flex items-center gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                              checked ? 'bg-[#FBF0DD] border-[#B8791E] text-[#B8791E] font-semibold' : 'border-outline-variant text-on-surface hover:bg-surface-container-low'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleEditUserArea(a.id)}
                              className="w-3.5 h-3.5 rounded text-primary accent-[#B8791E]"
                            />
                            <span className="font-mono font-bold shrink-0">[{a.codigo}]</span>
                            <span className="truncate">{a.nombre}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Panel Footer Actions */}
              <div className="p-4 border-t border-outline-variant bg-surface-bright flex justify-between items-center gap-3 mt-auto">
                {selectedUser.status === 'ACTIVE' ? (
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(selectedUser)}
                    className="px-4 py-2 bg-transparent border border-error/40 text-error text-xs font-semibold rounded-lg hover:bg-error-container/40 transition-colors flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">block</span>
                    Deshabilitar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(selectedUser)}
                    className="px-4 py-2 bg-transparent border border-outline-variant text-on-surface text-xs font-semibold rounded-lg hover:bg-surface-container-low transition-colors flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    Habilitar
                  </button>
                )}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setPanelMode('CREATE')}
                    className="px-4 py-2 bg-transparent border border-outline-variant text-on-surface text-xs font-semibold rounded-lg hover:bg-surface-container-low transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveRoles}
                    className="px-4 py-2 bg-primary-container text-on-primary text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-sm flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">save</span>
                    Guardar
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* CREATE USER PANEL */
            <>
              {/* Panel Header */}
              <div className="p-4 border-b border-outline-variant bg-surface-bright flex justify-between items-center">
                <h3 className="text-base font-semibold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">person_add</span>
                  Invitar Nuevo Usuario
                </h3>
              </div>

              {/* Form Area */}
              <form onSubmit={handleCreateUser} className="p-4 flex-1 overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                      Nombre <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newUser.firstName}
                      onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                      placeholder="Juan"
                      required
                      className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                      Apellidos <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newUser.lastName}
                      onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                      placeholder="Pérez"
                      required
                      className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Usuario <span className="text-red-500">*</span> (8-12 minúsculas)
                  </label>
                  <input
                    type="text"
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    placeholder="jperez"
                    required
                    className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Correo Electrónico <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="juan.perez@institucion.gob.mx"
                    required
                    className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Contraseña <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="••••••••"
                    required
                    className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    placeholder="5512345678"
                    className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                </div>

                {/* Roles checkboxes for new user */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                    Asignar Roles Iniciales <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-2">
                    {ROLE_DEFS.map((r) => {
                      const checked = !!newUserRoles[r.codigo]
                      return (
                        <label
                          key={r.codigo}
                          className={`flex items-center justify-between p-2.5 border rounded-lg cursor-pointer transition-colors ${
                            checked
                              ? 'border-secondary/40 bg-secondary-fixed/10'
                              : 'border-outline-variant hover:bg-surface-container-low'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setNewUserRoles((t) => ({ ...t, [r.codigo]: e.target.checked }))
                              }
                              className="w-4 h-4 rounded text-primary border-outline focus:ring-secondary focus:ring-2 accent-[#002449] cursor-pointer"
                            />
                            <span className="text-xs font-semibold text-on-surface">{r.nombre}</span>
                          </div>
                          <span
                            className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold border"
                            style={{
                              backgroundColor: r.badgeBg,
                              color: r.badgeColor,
                              borderColor: r.badgeBorder,
                            }}
                          >
                            {r.codigo}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>

                {/* Selección de Áreas si tiene R5 seleccionado */}
                {newUserRoles.R5 && (
                  <div className="space-y-2 pt-2 border-t border-dashed border-outline-variant">
                    <label className="text-xs font-semibold text-[#B8791E] uppercase tracking-wider flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">domain</span>
                      Áreas Asignadas (Personal de Área R5) <span className="text-red-500">*</span>
                    </label>
                    <p className="text-xs text-on-surface-variant">
                      Selecciona a qué áreas pertenece este nuevo usuario para recibir correspondencia.
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                      {areasList.map((a) => {
                        const checked = newUserAreaIds.includes(a.id)
                        return (
                          <label
                            key={a.id}
                            className={`flex items-center gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                              checked ? 'bg-[#FBF0DD] border-[#B8791E] text-[#B8791E] font-semibold' : 'border-outline-variant text-on-surface hover:bg-surface-container-low'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleNewUserArea(a.id)}
                              className="w-3.5 h-3.5 rounded text-primary accent-[#B8791E]"
                            />
                            <span className="font-mono font-bold shrink-0">[{a.codigo}]</span>
                            <span className="truncate">{a.nombre}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-primary-container text-on-primary text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-sm flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[16px]">person_add</span>
                    Crear Usuario
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Confirmación de habilitar/deshabilitar */}
      <ConfirmDialog
        open={!!confirmTarget}
        variant={confirmTarget?.status === 'ACTIVE' ? 'danger' : 'default'}
        icon={confirmTarget?.status === 'ACTIVE' ? 'block' : 'person_check'}
        title={confirmTarget?.status === 'ACTIVE' ? 'Deshabilitar usuario' : 'Habilitar usuario'}
        message={
          confirmTarget?.status === 'ACTIVE' ? (
            <>¿Seguro que deseas deshabilitar a <strong>{confirmTarget?.nombreCompleto || confirmTarget?.username}</strong>? Ya no podrá iniciar sesión y su sesión activa se cerrará.</>
          ) : (
            <>¿Deseas volver a habilitar a <strong>{confirmTarget?.nombreCompleto || confirmTarget?.username}</strong>? Podrá iniciar sesión de nuevo.</>
          )
        }
        confirmText={confirmTarget?.status === 'ACTIVE' ? 'Deshabilitar' : 'Habilitar'}
        onConfirm={async () => {
          const u = confirmTarget
          setConfirmTarget(null)
          if (u) await handleToggleEstado(u)
        }}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  )
}
