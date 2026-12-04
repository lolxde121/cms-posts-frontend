/**
 * components/Sidebar.jsx
 * Menú lateral colapsable con selector de sitio, 6 secciones de navegación,
 * botón para ocultar el panel y tarjeta de estado de Static Build en vivo.
 */
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { cmsApi, buildApi } from '../api/config'
import {
  ChartBarIcon,
  DocumentTextIcon,
  SwatchIcon,
  CloudArrowUpIcon,
  GlobeAltIcon,
  CpuChipIcon,
  ArrowRightOnRectangleIcon,
  BoltIcon,
  ChevronLeftIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'

const navItems = [
  { to: '/dashboard',    label: 'Dashboard & Metrics',       icon: ChartBarIcon },
  { to: '/posts',        label: 'Posts & Editor',            icon: DocumentTextIcon },
  { to: '/landing',      label: 'Landing Page',              icon: SparklesIcon },
  { to: '/templates',    label: 'Templates & Landing',       icon: SwatchIcon },
  { to: '/hosting',      label: 'Hosting & Deploy',          icon: CloudArrowUpIcon },
  { to: '/domains',      label: 'Domains',                   icon: GlobeAltIcon },
  { to: '/integrations', label: 'Integrations (APIs & Ads)', icon: CpuChipIcon },
]

export default function Sidebar({ onClose, onNavigate }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [siteName, setSiteName] = useState('Mi Blog')
  const [provider, setProvider] = useState('GitHub Pages')
  const [buildOk,  setBuildOk]  = useState(true)
  const [buildId,  setBuildId]  = useState('—')

  useEffect(() => {
    cmsApi.get('/api/v1/admin/site/config')
      .then((res) => {
        if (res.data?.site_name) setSiteName(res.data.site_name)
        setProvider(
          res.data?.hosting_provider === 'vercel'
            ? 'Vercel'
            : res.data?.hosting_provider === 'github_markdown'
              ? 'Next.js (GitHub → Vercel)'
              : 'GitHub Pages'
        )
      })
      .catch(() => {})

    buildApi.get('/api/v1/build/history?limit=1')
      .then((res) => {
        const last = res.data?.items?.[0]
        if (last) {
          setBuildOk(last.status !== 'FAILED')
          setBuildId(`build #${last.id}`)
        }
      })
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="w-64 flex-shrink-0 bg-surface border border-border rounded-2xl shadow-sm flex flex-col h-full p-3">
      {/* Cabecera de sitio + botón colapsar */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2.5 rounded-xl border border-border bg-secondary/50 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
            <BoltIcon className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground truncate">{siteName}</p>
            <p className="text-[11px] font-medium text-muted truncate">{provider}</p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-white border border-transparent hover:border-border transition-colors flex-shrink-0"
            title="Ocultar menú lateral"
          >
            <ChevronLeftIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => onNavigate && onNavigate()}
            className={({ isActive }) =>
              `nav-link text-[13px] ${isActive ? 'active' : ''}`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Tarjeta inferior de Static Build + usuario */}
      <div className="pt-3 space-y-2">
        <div className="rounded-xl border border-border bg-secondary/60 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-muted">Static Build</span>
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${buildOk ? 'text-green-600' : 'text-red-600'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${buildOk ? 'bg-green-500' : 'bg-red-500'}`} />
              {buildOk ? 'Healthy' : 'Failed'}
            </span>
          </div>
          <p className="text-[11px] font-mono font-semibold text-foreground mt-1 truncate">
            main · {buildId}
          </p>
        </div>

        <div className="flex items-center justify-between px-2 pt-1">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-foreground truncate">{user?.email || 'admin'}</p>
            <p className="text-[10px] font-semibold text-muted">{user?.rol}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Cerrar sesión"
          >
            <ArrowRightOnRectangleIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
