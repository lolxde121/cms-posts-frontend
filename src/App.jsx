/**
 * App.jsx
 * Enrutador principal de la SPA. Rutas protegidas requieren login.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login        from './pages/Login'
import Dashboard    from './pages/Dashboard'
import PostsList    from './pages/PostsList'
import PostEditor   from './pages/PostEditor'
import LandingEditor from './pages/LandingEditor'
import Templates    from './pages/Templates'
import HostingDeploy from './pages/HostingDeploy'
import Domains      from './pages/Domains'
import Integrations from './pages/Integrations'

// Ruta protegida: redirige al login si no hay sesión
function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Página pública */}
          <Route path="/login" element={<Login />} />

          {/* Rutas protegidas dentro del Layout (sidebar + header) */}
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard"    element={<Dashboard />} />
            <Route path="posts"        element={<PostsList />} />
            <Route path="posts/new"    element={<PostEditor />} />
            <Route path="posts/:id"    element={<PostEditor />} />
            <Route path="landing"      element={<LandingEditor />} />
            <Route path="templates"    element={<Templates />} />
            <Route path="hosting"      element={<HostingDeploy />} />
            <Route path="domains"      element={<Domains />} />
            <Route path="integrations" element={<Integrations />} />
          </Route>

          {/* Ruta desconocida → dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
