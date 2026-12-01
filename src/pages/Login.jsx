/**
 * pages/Login.jsx
 * Pantalla de inicio de sesión. Diseño minimalista fondo blanco.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GlobeAltIcon } from '@heroicons/react/24/outline'

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    const result = await login(email, password)
    if (result.ok) {
      navigate('/dashboard', { replace: true })
    } else {
      setError(result.message)
    }
  }

  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-accent rounded-2xl mb-4 shadow-sm">
            <GlobeAltIcon className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">CMS Panel</h1>
          <p className="text-sm text-muted mt-1">Inicia sesión para continuar</p>
        </div>

        {/* Tarjeta de formulario */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Correo electrónico</label>
              <input
                type="email"
                className="input-field"
                placeholder="admin@test.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div>
              <label className="label">Contraseña</label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-2.5 mt-2"
            >
              {loading ? 'Iniciando sesión…' : 'Entrar al panel'}
            </button>
          </form>

          <p className="text-xs text-center text-muted mt-5">
            Usuarios de prueba: <code className="bg-secondary px-1 rounded">admin@test.com</code> o{' '}
            <code className="bg-secondary px-1 rounded">editor@test.com</code>
            <br />Contraseña: <code className="bg-secondary px-1 rounded">Test1234!</code>
          </p>
        </div>
      </div>
    </div>
  )
}
