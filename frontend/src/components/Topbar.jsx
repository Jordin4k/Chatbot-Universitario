import { useState } from 'react'

function Topbar({ title, subtitle, usuario, onLogout, onToggleSidebar }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="topbar" style={{ position: 'relative' }}>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="hamburger" onClick={onToggleSidebar}>☰</button>
        <div className="topbar-title">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <div style={{ position: 'relative' }}>
          <div
            className="avatar"
            title={usuario?.nombre}
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ cursor: 'pointer' }}
          >
            {usuario?.nombre?.charAt(0).toUpperCase() || 'U'}
          </div>

          {menuOpen && (
            <>
              <div
                onClick={() => setMenuOpen(false)}
                style={{
                  position: 'fixed', top: 0, left: 0,
                  width: '100vw', height: '100vh', zIndex: 10
                }}
              />
              <div style={{
                position: 'absolute', top: 48, right: 0,
                background: 'white', borderRadius: 12,
                boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                border: '1px solid #e2e8f0',
                minWidth: 220, zIndex: 20, overflow: 'hidden'
              }}>
                <div style={{
                  padding: '16px 20px',
                  background: '#f8fafc',
                  borderBottom: '1px solid #e2e8f0'
                }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: '#003087', color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 18, marginBottom: 10
                  }}>
                    {usuario?.nombre?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ fontWeight: 700, color: '#1e293b', fontSize: 15 }}>
                    {usuario?.nombre}
                  </div>
                  <div style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>
                    {usuario?.cedula}
                  </div>
                </div>

                <div style={{ padding: '8px 0' }}>
                  <button style={{
                    width: '100%', padding: '10px 20px',
                    border: 'none', background: 'none',
                    textAlign: 'left', cursor: 'pointer',
                    fontSize: 14, color: '#374151',
                    display: 'flex', alignItems: 'center', gap: 10
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    👤 Mi perfil
                  </button>
                  <div style={{ borderTop: '1px solid #e2e8f0', margin: '8px 0' }} />
                  <button
                    onClick={onLogout}
                    style={{
                      width: '100%', padding: '10px 20px',
                      border: 'none', background: 'none',
                      textAlign: 'left', cursor: 'pointer',
                      fontSize: 14, color: '#dc2626',
                      display: 'flex', alignItems: 'center', gap: 10
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    🚪 Cerrar sesión
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Topbar