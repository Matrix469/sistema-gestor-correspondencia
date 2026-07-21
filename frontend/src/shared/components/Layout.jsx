// Layout principal de la aplicación (esqueleto). TODO: integrar router y RBAC por rol.
export default function Layout({ children }) {
  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>Gestor de Correspondencia</h1>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
