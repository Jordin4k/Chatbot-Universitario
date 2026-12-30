
import { useState } from 'react'
import utnLogo from '../assets/UTNCHAT.svg'

const API_URL = import.meta.env.VITE_API_URL

function Login({ onLogin }) {
  const [form, setForm] = useState({ cedula: '', password: '' })
  const [formReg, setFormReg] = useState({ nombre: '', cedula: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [modo, setModo] = useState('login')

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const data = await res.json()
      if (res.ok && data.token) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('usuario', JSON.stringify(data.usuario))
        onLogin(data.usuario, data.token)
      } else {
        setError(data.mensaje || 'Usuario o contraseña inválidos')
      }
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const handleRegistro = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formReg)
      })
      const data = await res.json()
      if (res.ok) {
        const resLogin = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cedula: formReg.cedula, password: formReg.password })
        })
        const dataLogin = await resLogin.json()
        if (resLogin.ok && dataLogin.token) {
          localStorage.setItem('token', dataLogin.token)
          localStorage.setItem('usuario', JSON.stringify(dataLogin.usuario))
          onLogin(dataLogin.usuario, dataLogin.token)
        }
      } else {
        setError(data.mensaje || 'Error al registrarse')
      }
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '1.5px solid #C8C9C7',
    borderRadius: 10,
    fontSize: 20,
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: "'Source Sans 3', 'Helvetica Neue', sans-serif",
    color: '#1e293b',
    transition: 'border-color 0.2s',
  }

  const labelStyle = {
    fontSize: 19,
    fontWeight: 700,
    color: '#003087',
    display: 'block',
    marginBottom: 6,
    fontFamily: "'Nunito', 'Century Gothic', sans-serif",
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #002060 0%, #003087 50%, #7EB2DD 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
      fontFamily: "'Source Sans 3', 'Helvetica Neue', sans-serif",
    }}>
      <div style={{
        background: 'white',
        borderRadius: 20,
        padding: '40px 44px',
        width: '100%',
        maxWidth: 440,
        boxShadow: '0 24px 64px rgba(0,32,96,0.35)',
        border: '1px solid rgba(126,178,221,0.3)',
      }}>

        {/* Logo + título */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img
            src={utnLogo}
            alt="UTN"
            style={{ height: 72, objectFit: 'contain', marginBottom: 16 }}
          />
          <h2 style={{
            fontFamily: "'Nunito', 'Century Gothic', sans-serif",
            color: '#003087',
            fontWeight: 800,
            fontSize: 22,
            margin: '0 0 6px 0',
            letterSpacing: '-0.3px',
          }}>
            Asistente Virtual UTN
          </h2>
          <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>
            {modo === 'login' ? 'Inicia sesión para continuar' : 'Crea tu cuenta'}
          </p>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          background: '#E8F0F9',
          borderRadius: 12,
          padding: 4,
          marginBottom: 28,
          border: '1px solid rgba(126,178,221,0.3)',
        }}>
          {['login', 'registro'].map(m => (
            <button
              key={m}
              onClick={() => { setModo(m); setError('') }}
              style={{
                flex: 1,
                padding: '9px',
                border: 'none',
                borderRadius: 9,
                background: modo === m ? '#003087' : 'transparent',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                color: modo === m ? 'white' : '#003087',
                fontFamily: "'Nunito', sans-serif",
                boxShadow: modo === m ? '0 2px 8px rgba(0,48,135,0.3)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: 10,
            padding: '10px 16px',
            color: '#dc2626',
            fontSize: 14,
            marginBottom: 20,
            fontWeight: 600,
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Formulario login */}
        {modo === 'login' ? (
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Cédula</label>
              <input
                type="text"
                placeholder="Tu número de cédula"
                value={form.cedula}
                onChange={e => setForm({ ...form, cedula: e.target.value })}
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#7EB2DD'}
                onBlur={e => e.target.style.borderColor = '#C8C9C7'}
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={labelStyle}>Contraseña</label>
              <input
                type="password"
                placeholder="Tu contraseña"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#7EB2DD'}
                onBlur={e => e.target.style.borderColor = '#C8C9C7'}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                background: loading ? '#7EB2DD' : '#003087',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 800,
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: "'Nunito', sans-serif",
                letterSpacing: '0.3px',
                boxShadow: '0 4px 16px rgba(0,48,135,0.3)',
                transition: 'all 0.2s',
              }}
            >
              {loading ? 'Ingresando...' : 'Ingresar '}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegistro}>
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Nombre completo</label>
              <input
                type="text"
                placeholder="Tu nombre completo"
                value={formReg.nombre}
                onChange={e => setFormReg({ ...formReg, nombre: e.target.value })}
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#7EB2DD'}
                onBlur={e => e.target.style.borderColor = '#C8C9C7'}
              />
            </div>
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Cédula</label>
              <input
                type="text"
                placeholder="Tu número de cédula"
                value={formReg.cedula}
                onChange={e => setFormReg({ ...formReg, cedula: e.target.value })}
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#7EB2DD'}
                onBlur={e => e.target.style.borderColor = '#C8C9C7'}
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label style={labelStyle}>Contraseña</label>
              <input
                type="password"
                placeholder="Elige una contraseña"
                value={formReg.password}
                onChange={e => setFormReg({ ...formReg, password: e.target.value })}
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#7EB2DD'}
                onBlur={e => e.target.style.borderColor = '#C8C9C7'}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                background: loading ? '#7EB2DD' : '#003087',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 800,
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: "'Nunito', sans-serif",
                letterSpacing: '0.3px',
                boxShadow: '0 4px 16px rgba(0,48,135,0.3)',
                transition: 'all 0.2s',
              }}
            >
              {loading ? 'Registrando...' : 'Crear cuenta'}
            </button>
          </form>
        )}

        {/* Footer */}
        <p style={{
          textAlign: 'center',
          fontSize: 12,
          color: '#94a3b8',
          marginTop: 24,
          marginBottom: 0,
        }}>
          Universidad Técnica Nacional © 2024
        </p>
      </div>
    </div>
  )
}

export default Login

