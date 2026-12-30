import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API_URL = import.meta.env.VITE_API_URL

const suggestions = [
  { icon: '📚', label: 'Información académica' },
  { icon: '🎓', label: 'Admisiones' },
  { icon: '📄', label: 'Servicios' },
]

function formatMessage(msg) {
  if (!msg) return ''
  if (typeof msg === 'string') return msg
  return msg.content || msg.text || msg.respuesta || msg.pregunta || msg.mensaje || JSON.stringify(msg)
}

/**
 * Props:
 *  - token
 *  - viewingConversationId: ID del historial que se quiere VER (null = chat activo)
 *  - onLogout
 *  - onPrimerMensaje: callback cuando se crea la primera conversación activa
 *  - onConversacionCreada: callback(id, titulo) con el nuevo ID y la primera pregunta como título
 */
function ChatWindow({ token, viewingConversationId, onLogout, onPrimerMensaje, onConversacionCreada }) {
  // Mensajes y estado del chat ACTIVO
  const [activeMessages, setActiveMessages] = useState([])
  const [activeConversationId, setActiveConversationId] = useState(null)

  // Mensajes del historial que se está viendo
  const [historyMessages, setHistoryMessages] = useState([])

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  // ¿Estamos viendo un historial distinto al chat activo?
  const isViewingHistory = viewingConversationId !== null && viewingConversationId !== activeConversationId

  const messagesEndRef = useRef(null)
  const abortRef = useRef(null)
  const typeTimerRef = useRef(null)

  // Mensajes que se muestran en pantalla
  const displayedMessages = isViewingHistory ? historyMessages : activeMessages

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeMessages, historyMessages])

  // Cuando cambia el historial a ver
  useEffect(() => {
    if (viewingConversationId && viewingConversationId !== activeConversationId) {
      cargarMensajes(viewingConversationId)
    }
  }, [viewingConversationId])

  const cargarMensajes = async (convId) => {
    try {
      const res = await fetch(`${API_URL}/conversations/${convId}/messages`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (res.status === 401) { onLogout(); return }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      if (Array.isArray(data)) {
        setHistoryMessages(data.map((item) => ({
          role: item.role === 'userMessage' ? 'user' : 'bot',
          content: formatMessage(item)
        })))
      }
    } catch (err) {
      console.error('Error cargando mensajes:', err)
      setHistoryMessages([])
    }
  }

  const stopAll = () => {
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null }
    if (typeTimerRef.current) { clearTimeout(typeTimerRef.current); typeTimerRef.current = null }
    setLoading(false)
  }

  const typeText = (text, index) => {
    if (index >= text.length) { setLoading(false); return }
    const chunkSize = text.length > 200 ? 5 : 2
    const nextIndex = Math.min(index + chunkSize, text.length)
    setActiveMessages(prev => {
      const updated = [...prev]
      updated[updated.length - 1] = { role: 'bot', content: text.slice(0, nextIndex) }
      return updated
    })
    typeTimerRef.current = setTimeout(() => typeText(text, nextIndex), 15)
  }

  const sendMessage = async (text) => {
    // Bloqueado si está viendo historial, cargando, o sin texto
    if (isViewingHistory) return
    const userText = text || input.trim()
    if (!userText || loading) return

    setActiveMessages(prev => [...prev, { role: 'user', content: userText }])
    setInput('')
    setLoading(true)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      // Si ya hay conversación activa → continuar; si no → crear nueva
      const isContinuing = Boolean(activeConversationId)
      const endpoint = isContinuing
        ? `${API_URL}/conversations/${activeConversationId}/messages`
        : `${API_URL}/conversations`

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ pregunta: userText }),
        signal: controller.signal
      })

      if (res.status === 401) { onLogout(); return }

      if (!res.ok) {
        const errorData = await res.json().catch(() => null)
        throw new Error(errorData?.mensaje || `HTTP ${res.status}`)
      }

      const data = await res.json()
      const reply = data.respuesta || data.text || data.answer || 'No pude obtener una respuesta.'

      // Si era una conversación nueva, guardar el ID como activo
      if (!isContinuing && data.id) {
        setActiveConversationId(data.id)
        onConversacionCreada?.(data.id, userText) // 👈 Pasar ID y primera pregunta como título
        onPrimerMensaje?.()
      }

      setActiveMessages(prev => [...prev, { role: 'bot', content: '' }])
      setTimeout(() => typeText(reply, 0), 100)

    } catch (e) {
      if (e.name === 'AbortError') return
      console.error('Error enviando mensaje:', e)
      setActiveMessages(prev => [...prev, {
        role: 'bot',
        content: '⚠️ Error al conectar con el servidor de conversaciones.'
      }])
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const isEmpty = displayedMessages.length === 0

  return (
    <div className="chat-area">
      {isEmpty ? (
        <div className="chat-welcome">
          <div>
            <img src="/UTNCHAT.svg" alt="UTN" style={{ width: '15%', objectFit: 'contain' }} />
          </div>
          <div className="welcome-msg">
            <h2>👋 Hola, ¿cómo puedo ayudarte<br />el día de hoy?</h2>
          </div>
          <div className="suggestion-chips">
            {suggestions.map(s => (
              <button key={s.label} className="chip" onClick={() => sendMessage(s.label)}>
                <span>{s.icon}</span><span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="messages-container">
          {displayedMessages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              {msg.role === 'bot' && <div className="message-avatar">🤖</div>}
              <div className="message-bubble">
                {msg.role === 'bot'
                  ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                  : msg.content
                }
              </div>
            </div>
          ))}
          {loading && activeMessages[activeMessages.length - 1]?.role !== 'bot' && (
            <div className="message bot">
              <div className="message-avatar">🤖</div>
              <div className="message-bubble">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      <div className="chat-input-area">
        {isViewingHistory ? (
          <div style={{
            padding: 16, color: '#64748b', background: '#f8fafc',
            borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 14
          }}>
            Estás viendo un chat anterior. Haz clic en{' '}
            <strong>Continuar conversación</strong> en el menú para volver a tu chat activo.
          </div>
        ) : (
          <div className="chat-input-wrapper">
            <input
              type="text"
              placeholder={loading ? 'El asistente está escribiendo...' : 'Escribe tu mensaje aquí...'}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={loading}
            />
            <button
              className="btn-send"
              onClick={() => loading ? stopAll() : sendMessage()}
              disabled={!loading && !input.trim()}
              style={{ background: loading ? '#dc2626' : undefined }}
            >
              {loading ? '⏹' : '➤'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatWindow