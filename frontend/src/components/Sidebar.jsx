import { useState, useEffect } from 'react'
import utnLogo from '../assets/UTN.png'

const API_URL = import.meta.env.VITE_API_URL

const bottomItems = [
  { icon: '🚪', label: ' 🚪 Cerrar sesión', id: 'logout' }
]

function Sidebar({
  activeItem,
  onNavigate,
  onVolverAlChat,
  isViewingHistory,
  token,
  onSelectConversacion,
  onLogout,
  isOpen,
  onClose,
  conversacionesExtras = [] // 👈 Nuevas conversaciones locales
}) {
  const [conversaciones, setConversaciones] = useState([])
  const [loadingConv, setLoadingConv] = useState(false)

  useEffect(() => {
    if (token) cargarConversaciones()
  }, [token])

  const cargarConversaciones = async () => {
    setLoadingConv(true)
    try {
      const res = await fetch(`${API_URL}/conversations`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      })
      if (res.status === 401) { onLogout(); return }
      if (res.ok) {
        const data = await res.json()
        setConversaciones(Array.isArray(data) ? data : [])
      } else {
        setConversaciones([])
      }
    } catch (error) {
      console.error('Error cargando conversaciones:', error)
      setConversaciones([])
    } finally {
      setLoadingConv(false)
    }
  }

  const handleSelectConversacion = (conversationId) => {
    onSelectConversacion(conversationId)
    onNavigate('chat')
  }

  // 👈 Combinar conversaciones del servidor con las nuevas locales
  // Las nuevas van primero para que aparezcan arriba
  const todasLasConversaciones = [
    ...conversacionesExtras,
    ...conversaciones.filter(
      conv => !conversacionesExtras.some(
        extra => extra.id === (conv.id_conversacion || conv.id)
      )
    )
  ]

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`}>

      <div className="sidebar-logo">
        <img src={utnLogo} alt="UTN" style={{ width: 130, height: 150, objectFit: 'contain' }} />
      </div>

      <nav className="sidebar-nav">

        {/* Botón principal: siempre visible, cambia según el estado */}
        <button
          className={`nav-item active`}
          onClick={isViewingHistory ? onVolverAlChat : undefined}
          style={{
            cursor: isViewingHistory ? 'pointer' : 'default',
            fontSize: 15,
            padding: '12px 16px',
          }}
          title={isViewingHistory ? 'Volver a tu chat activo' : 'Estás en tu chat activo'}
        >
          <span>{isViewingHistory ? 'Continuar conversación' : 'Conversación actual'}</span>
        </button>

        {/* Historial de conversaciones */}
        <div style={{
          marginTop: 16, paddingTop: 16,
          borderTop: '1px solid rgba(126,178,221,0.25)'
        }}>
          <div style={{
            padding: '6px 16px 10px',
            color: 'white', fontSize: 18, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.8px',
            fontFamily: 'Nunito, sans-serif'
          }}>
            Historial
          </div>

          {loadingConv && conversaciones.length === 0 ? (
            <div style={{ padding: '32px 32px', color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>
              Cargando...
            </div>
          ) : todasLasConversaciones.length > 0 ? (
            todasLasConversaciones.map(conv => (
              <button
                key={conv.id_conversacion || conv.id}
                onClick={() => handleSelectConversacion(conv.id_conversacion || conv.id)}
                style={{
                  width: 'calc(100% - 20px)', margin: '3px 10px',
                  padding: '10px 12px',
                  background: 'rgba(126,178,221,0.1)',
                  border: '1px solid rgba(126,178,221,0.2)',
                  borderRadius: 8, color: 'rgba(255,255,255,0.8)',
                  fontSize: 14, fontFamily: 'Source Sans 3, sans-serif',
                  textAlign: 'left', cursor: 'pointer',
                  whiteSpace: 'nowrap', overflow: 'hidden',
                  textOverflow: 'ellipsis', transition: 'all 0.2s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(126,178,221,0.25)'
                  e.currentTarget.style.color = 'white'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(126,178,221,0.1)'
                  e.currentTarget.style.color = 'rgba(255,255,255,0.8)'
                }}
              >
                {conv.titulo || conv.pregunta || 'Conversación'}
              </button>
            ))
          ) : (
            <div style={{ padding: '8px 16px', color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>
              No hay conversaciones aún.
            </div>
          )}
        </div>
      </nav>

      <div className="sidebar-bottom">
       
        {bottomItems.map(item => (
          <button
            key={item.id}
            className="nav-item cerrar"
            onClick={() => onNavigate(item.id)}
          >
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Sidebar