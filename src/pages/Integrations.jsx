/**
 * pages/Integrations.jsx
 * Configuración de credenciales y tokens: Google Analytics, Google Ads, GitHub y Vercel,
 * con guías desplegables paso a paso para saber dónde obtener cada credencial.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cmsApi } from '../api/config'
import { useAuth } from '../context/AuthContext'
import {
  Cog6ToothIcon, KeyIcon, ChartBarIcon, CurrencyDollarIcon,
  QuestionMarkCircleIcon, ChevronDownIcon, ChevronUpIcon, ArrowRightIcon
} from '@heroicons/react/24/outline'

function HelpAccordion({ title, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <QuestionMarkCircleIcon className="w-4 h-4 text-blue-500" />
          {title}
        </span>
        {open ? <ChevronUpIcon className="w-3.5 h-3.5" /> : <ChevronDownIcon className="w-3.5 h-3.5" />}
      </button>
      {open && (
        <div className="px-4 pb-3 pt-1 text-xs text-slate-600 space-y-1.5 border-t border-slate-200/80">
          {children}
        </div>
      )}
    </div>
  )
}

export default function Integrations() {
  const { isAdmin } = useAuth()

  const [gaId,          setGaId]          = useState('')
  const [gaEnabled,     setGaEnabled]     = useState(false)
  const [gadsId,        setGadsId]        = useState('')
  const [gadsEnabled,   setGadsEnabled]   = useState(false)
  const [githubToken,   setGithubToken]   = useState('')
  const [githubSet,     setGithubSet]     = useState(false)
  const [vercelToken,   setVercelToken]   = useState('')
  const [vercelSet,     setVercelSet]     = useState(false)
  const [saving,        setSaving]        = useState(false)
  const [msg,           setMsg]           = useState(null)

  useEffect(() => {
    cmsApi.get('/api/v1/admin/site/config').then((res) => {
      const c = res.data
      setGaId(c.ga_measurement_id || '')
      setGaEnabled(Boolean(c.ga_enabled))
      setGadsId(c.google_ads_id || '')
      setGadsEnabled(Boolean(c.google_ads_enabled))
      setGithubSet(Boolean(c.github_token_set))
      setVercelSet(Boolean(c.vercel_token_set))
    }).catch(() => {})
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!isAdmin) {
      setMsg({ type: 'error', text: 'Solo un ADMIN puede guardar tokens e integraciones.' })
      return
    }
    setSaving(true)
    setMsg(null)
    try {
      const payload = {
        ga_measurement_id: gaId,
        ga_enabled: gaEnabled,
        google_ads_id: gadsId,
        google_ads_enabled: gadsEnabled,
      }
      if (githubToken.trim()) payload.github_token = githubToken.trim()
      if (vercelToken.trim()) payload.vercel_token = vercelToken.trim()

      const res = await cmsApi.patch('/api/v1/admin/site/config', payload)
      setGithubSet(Boolean(res.data.github_token_set))
      setVercelSet(Boolean(res.data.vercel_token_set))
      setGithubToken('')
      setVercelToken('')
      setMsg({ type: 'ok', text: 'Integraciones guardadas en la base de datos ✓' })
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error?.message || 'Error al guardar' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 animate-fadein">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Integraciones & APIs</h1>
          <p className="text-sm text-muted mt-0.5">
            Conecta Google Analytics, Google Ads y tus tokens de despliegue sin tocar archivos del servidor
          </p>
        </div>
        <Link to="/hosting" className="btn-secondary text-xs py-1.5 flex items-center gap-1.5">
          Configurar repositorio / deploy
          <ArrowRightIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      {msg && (
        <div className={`text-xs px-4 py-2.5 rounded-xl border ${
          msg.type === 'ok'
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-600 border-red-200'
        }`}>
          {msg.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Tokens de Deploy */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <KeyIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Tokens de Despliegue (GitHub Pages & Vercel)</h2>
              <p className="text-xs text-muted">Se guardan en SQLite; deja el campo vacío si no quieres reemplazar el token actual</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="label flex items-center justify-between">
                <span>GitHub Personal Access Token</span>
                <span className={`text-[11px] font-medium ${githubSet ? 'text-green-600' : 'text-muted'}`}>
                  {githubSet ? '● Configurado' : '○ Sin configurar'}
                </span>
              </label>
              <input
                type="password"
                className="input-field font-mono text-xs"
                placeholder={githubSet ? '•••••••••••• (ya configurado)' : 'github_pat_... o ghp_...'}
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
              />
              <HelpAccordion title="¿Cómo obtener el token de GitHub?">
                <ol className="list-decimal ml-4 space-y-1">
                  <li>Entra a <strong>github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens</strong>.</li>
                  <li>Haz clic en <strong>Generate new token</strong> y selecciona tu repositorio del blog.</li>
                  <li>En <strong>Permissions → Contents</strong> elige <strong>Read and write</strong>.</li>
                  <li>Copia el token generado y pégalo aquí. Luego configura tu repo en <Link to="/hosting" className="text-blue-600 underline">Hosting & Deploy</Link>.</li>
                </ol>
              </HelpAccordion>
            </div>

            <div className="space-y-2">
              <label className="label flex items-center justify-between">
                <span>Vercel API Token</span>
                <span className={`text-[11px] font-medium ${vercelSet ? 'text-green-600' : 'text-muted'}`}>
                  {vercelSet ? '● Configurado' : '○ Sin configurar'}
                </span>
              </label>
              <input
                type="password"
                className="input-field font-mono text-xs"
                placeholder={vercelSet ? '•••••••••••• (ya configurado)' : 'vercel_xxxxxxxxxxxx'}
                value={vercelToken}
                onChange={(e) => setVercelToken(e.target.value)}
              />
              <HelpAccordion title="¿Cómo obtener el token de Vercel?">
                <ol className="list-decimal ml-4 space-y-1">
                  <li>Inicia sesión en <strong>vercel.com</strong> y ve a <strong>Account Settings → Tokens</strong>.</li>
                  <li>Haz clic en <strong>Create</strong>, dale un nombre (ej. <em>CMS</em>) y copia el token.</li>
                  <li>Para disparar despliegues automáticos también puedes usar un <strong>Deploy Hook URL</strong> en <Link to="/hosting" className="text-blue-600 underline">Hosting & Deploy</Link>.</li>
                </ol>
              </HelpAccordion>
            </div>
          </div>
        </div>

        {/* Google Analytics */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-accent/10 text-accent">
                <ChartBarIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Google Analytics 4</h2>
                <p className="text-xs text-muted">Inyecta automáticamente el script de medición en cada página HTML generada</p>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={gaEnabled}
                onChange={(e) => setGaEnabled(e.target.checked)}
                className="rounded border-border text-accent focus:ring-accent"
              />
              Habilitado
            </label>
          </div>
          <div>
            <label className="label">Measurement ID</label>
            <input
              className="input-field font-mono text-xs"
              placeholder="G-XXXXXXXXXX"
              value={gaId}
              onChange={(e) => setGaId(e.target.value)}
            />
          </div>
          <HelpAccordion title="¿Dónde encuentro mi Measurement ID?">
            <p>
              En Google Analytics 4 ve a <strong>Administrar → Flujos de datos</strong>, selecciona tu flujo web y copia el <strong>ID de medición</strong> (empieza con <code className="font-mono">G-</code>).
            </p>
          </HelpAccordion>
        </div>

        {/* Google Ads */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-orange-50 text-orange-600">
                <CurrencyDollarIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">Google Ads / AdSense</h2>
                <p className="text-xs text-muted">Activa el indicador de monetización e ingresos estimados en el Dashboard</p>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={gadsEnabled}
                onChange={(e) => setGadsEnabled(e.target.checked)}
                className="rounded border-border text-accent focus:ring-accent"
              />
              Habilitado
            </label>
          </div>
          <div>
            <label className="label">Publisher / Customer ID</label>
            <input
              className="input-field font-mono text-xs"
              placeholder="ca-pub-xxxxxxxxxxxxxxxx"
              value={gadsId}
              onChange={(e) => setGadsId(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving || !isAdmin} className="btn-primary flex items-center gap-2">
            <Cog6ToothIcon className="w-4 h-4" />
            {saving ? 'Guardando…' : 'Guardar integraciones'}
          </button>
        </div>
      </form>
    </div>
  )
}
