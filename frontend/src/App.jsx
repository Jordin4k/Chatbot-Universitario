import { useState, useEffect } from 'react'
import Login from './pages/Login.jsx'
import Chat from './pages/Chat.jsx'

function App() {
  const [usuario, setUsuario] = useState(null)
  const [token, setToken] = useState(null)



  
  useEffect(() => {
    const u = localStorage.getItem('usuario')
    const t = localStorage.getItem('token')
    if (u && t) {
      setUsuario(JSON.parse(u))
      setToken(t)
    }
  }, [])

  const handleLogin = (u, t) => {
    setUsuario(u)
    setToken(t)
  }

  const handleLogout = () => {
    localStorage.removeItem('usuario')
    localStorage.removeItem('token')
    setUsuario(null)
    setToken(null)
  }

  if (!usuario) return <Login onLogin={handleLogin} />
  return <Chat usuario={usuario} token={token} onLogout={handleLogout} handleLogout={handleLogout} />
}

export default App