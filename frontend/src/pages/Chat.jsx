import { useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import Topbar from '../components/Topbar.jsx'
import ChatWindow from '../components/ChatWindow.jsx'

function Chat({ usuario, token, onLogout }) {
  const [activeItem, setActiveItem] = useState('chat')
  const [viewingConversationId, setViewingConversationId] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [conversacionesActualizadas, setConversacionesActualizadas] = useState([]) // 👈 Nuevo estado

  const handleNavigate = (id) => {
    if (id === 'logout') { onLogout(); return }
    setActiveItem(id)
    setSidebarOpen(false)
  }

  // Usuario selecciona un historial → se muestra en modo lectura
  const handleSelectConversacion = (id) => {
    setViewingConversationId(id)
    setActiveItem('chat')
    setSidebarOpen(false)
  }

  // Usuario toca "Continuar conversación" → vuelve al chat activo
  const handleVolverAlChat = () => {
    setViewingConversationId(null)
    setSidebarOpen(false)
  }

  // 👈 Nueva función: cuando se crea una conversación
  const handleConversacionCreada = (id, titulo) => {
    // Agregar la nueva conversación al estado local
    const nuevaConversacion = {
      id_conversacion: id,
      id: id,
      titulo: titulo || 'Conversación',
      pregunta: titulo
    }
    
    setConversacionesActualizadas(prev => [nuevaConversacion, ...prev])
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar
        activeItem={activeItem}
        onNavigate={handleNavigate}
        isViewingHistory={viewingConversationId !== null}
        onVolverAlChat={handleVolverAlChat}
        token={token}
        usuario={usuario}
        onSelectConversacion={handleSelectConversacion}
        onLogout={onLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversacionesExtras={conversacionesActualizadas} // 👈 Pasar conversaciones nuevas
      />

      <div className="main-content">
        <Topbar
          title="Asistente UTN"
          subtitle="Tu asistente virtual de la Universidad Técnica Nacional"
          usuario={usuario}
          onLogout={onLogout}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        <ChatWindow
          token={token}
          usuario={usuario}
          viewingConversationId={viewingConversationId}
          onLogout={onLogout}
          onPrimerMensaje={() => {}}
          onConversacionCreada={handleConversacionCreada} // 👈 Pasar el manejador
        />
      </div>
    </div>
  )
}

export default Chat