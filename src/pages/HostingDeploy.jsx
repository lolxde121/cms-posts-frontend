/**
 * pages/HostingDeploy.jsx
 * Configuración de hosting (GitHub Pages / Vercel), dominio personalizado,
 * guía rápida paso a paso e historial de builds desde api_build.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cmsApi, buildApi, BUILD_URL } from '../api/config'
import { useAuth } from '../context/AuthContext'
import {
  ServerIcon, RocketLaunchIcon, ArrowPathIcon, GlobeAltIcon,
  ArrowTopRightOnSquareIcon, InformationCircleIcon, CheckCircleIcon,
  ExclamationTriangleIcon, WrenchScrewdriverIcon
} from '@heroicons/react/24/outline'

function BuildStatusBadge({ status }) {
  const cls = {
    SUCCESS: 'badge-publicado',
    RUNNING: 'badge-borrador',
    PENDING: 'badge-borrador',
    FAILED:  'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200',
  }[status] || 'badge-archivado'
  return <span className={cls}>{status}</span>
}

export default function HostingDeploy() {
  const { isAdmin } = useAuth()

  const [provider,       setProvider]       = useState('github_pages')
  const [githubRepo,     setGithubRepo]     = useState('')
  const [githubBranch,   setGithubBranch]   = useState('gh-pages')
  const [vercelProj,     setVercelProj]     = useState('')
  const [customDomain,   setCustomDomain]   = useState('')
  const [webhookUrl,     setWebhookUrl]     = useState('')
  const [githubTokenSet, setGithubTokenSet] = useState(false)
  const [vercelTokenSet, setVercelTokenSet] = useState(false)
  const [history,        setHistory]        = useState([])
  const [loading,        setLoading]        = useState(true)
  const [saving,         setSaving]         = useState(false)
  const [deploying,      setDeploying]      = useState(false)
  const [msg,            setMsg]            = useState(null)

  const loadData = async () => {
    setLoading(true)
    try {
      const [cfgRes, histRes] = await Promise.all([
        cmsApi.get('/api/v1/admin/site/config'),
        buildApi.get('/api/v1/build/history?limit=15'),
      ])
      const c = cfgRes.data
      setProvider(c.hosting_provider || 'github_pages')
      setGithubRepo(c.github_repo || '')
      setGithubBranch(c.github_branch || 'gh-pages')
      setVercelProj(c.vercel_project_id || '')
      setCustomDomain(c.custom_domain || '')
      setWebhookUrl(c.rebuild_webhook_url || '')
      setGithubTokenSet(Boolean(c.github_token_set))
      setVercelTokenSet(Boolean(c.vercel_token_set))
      setHistory(histRes.data.items || [])
    } catch (_) {}
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!isAdmin) {
      setMsg({ type: 'error', text: 'Solo un ADMIN puede modificar la configuración.' })
      return
    }
    setSaving(true)
    setMsg(null)
    try {
      await cmsApi.patch('/api/v1/admin/site/config', {
        hosting_provider: provider,
        github_repo: githubRepo,
        github_branch: githubBranch,
        vercel_project_id: vercelProj,
        custom_domain: customDomain,
        rebuild_webhook_url: webhookUrl,
      })
      setMsg({ type: 'ok', text: 'Configuración de hosting guardada ✓' })
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error?.message || 'Error al guardar' })
    } finally {
      setSaving(false)
    }
  }

  const handleManualDeploy = async () => {
    setDeploying(true)
    setMsg(null)
    try {
      await buildApi.post('/api/v1/build/trigger', { triggered_by: 'manual', provider })
      setMsg({ type: 'ok', text: '🚀 Build disparado correctamente. Revisa el historial abajo.' })
      setTimeout(loadData, 600)
    } catch (err) {
      setMsg({ type: 'error', text: 'No se pudo iniciar el build' })
    } finally {
      setDeploying(false)
    }
  }

  // Comprobar si el hosting remoto ya está listo para publicar en internet
  const isGithubPagesReady = provider === 'github_pages' && githubRepo.includes('/') && githubTokenSet
  const isGithubMdReady = provider === 'github_markdown' && githubRepo.includes('/') && githubTokenSet
  const isVercelReady = provider === 'vercel' && (Boolean(webhookUrl.trim()) || (Boolean(vercelProj.trim()) && vercelTokenSet))
  const isRemoteConfigured = isGithubPagesReady || isGithubMdReady || isVercelReady

  const publicSiteUrl = (() => {
    if (customDomain.trim()) return `https://${customDomain.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')}`
    if (isGithubPagesReady) {
      const [owner, repo] = githubRepo.trim().split('/')
      return `https://${owner}.github.io/${repo}/`
    }
    if (isGithubMdReady) {
      return `https://github.com/${githubRepo.trim()}/tree/${githubBranch || 'main'}/posts`
    }
    return `${BUILD_URL}/site/`
  })()

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fadein">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Hosting, Deploy & Dominios</h1>
          <p className="text-sm text-muted mt-0.5">
            Configura a dónde se envía tu sitio HTML estático cada vez que publicas un post
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={publicSiteUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary flex items-center gap-1.5"
          >
            <ArrowTopRightOnSquareIcon className="w-4 h-4" />
            {isRemoteConfigured ? 'Abrir sitio en vivo' : 'Abrir vista previa local'}
          </a>
          <button
            onClick={handleManualDeploy}
            disabled={deploying}
            className="btn-primary flex items-center gap-2"
          >
            <RocketLaunchIcon className="w-4 h-4" />
            {deploying ? 'Desplegando…' : 'Deploy Manual'}
          </button>
        </div>
      </div>

      {/* Banner guía cuando aún no se configura GitHub Pages o Vercel */}
      {!loading && !isRemoteConfigured ? (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-700 flex-shrink-0">
                <InformationCircleIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  ¿Cómo publicar tu sitio en internet? (Actualmente solo se guarda en local)
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Ahora mismo tus posts se generan en <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono">localhost:8002/site/</code>.
                  Para subirlos automáticamente a <strong>GitHub Pages</strong> o <strong>Vercel</strong>, sigue estos 3 pasos:
                </p>
              </div>
            </div>
            <Link
              to="/integrations"
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 flex-shrink-0 bg-white"
            >
              <WrenchScrewdriverIcon className="w-3.5 h-3.5" />
              Ir a Integraciones
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            <div className="bg-white rounded-xl p-3 border border-blue-100 text-xs">
              <p className="font-semibold text-slate-800 mb-1">1. Agrega tu Token</p>
              <p className="text-slate-500">
                Ve a <Link to="/integrations" className="text-blue-600 underline font-medium">Integrations</Link> y pega tu
                <strong> GitHub Token</strong> (con permiso <em>Contents: Write</em>) o tu token/webhook de Vercel.
              </p>
              <p className={`mt-1.5 font-medium ${(githubTokenSet || vercelTokenSet) ? 'text-emerald-600' : 'text-amber-600'}`}>
                {(githubTokenSet || vercelTokenSet) ? '✓ Token guardado' : '○ Pendiente de configurar'}
              </p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-blue-100 text-xs">
              <p className="font-semibold text-slate-800 mb-1">2. Indica el destino abajo</p>
              <p className="text-slate-500">
                Elige <strong>GitHub Pages</strong> y escribe tu repo (<code className="font-mono">usuario/repo</code>), o elige <strong>Vercel</strong> y pega tu Deploy Hook.
              </p>
              <p className={`mt-1.5 font-medium ${(githubRepo.includes('/') || webhookUrl) ? 'text-emerald-600' : 'text-amber-600'}`}>
                {(githubRepo.includes('/') || webhookUrl) ? '✓ Destino indicado' : '○ Completa el formulario'}
              </p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-blue-100 text-xs">
              <p className="font-semibold text-slate-800 mb-1">3. Haz clic en Deploy Manual</p>
              <p className="text-slate-500">
                El CMS generará los HTML y los subirá a tu rama <code className="font-mono">gh-pages</code> o disparará el rebuild en Vercel.
              </p>
            </div>
          </div>
        </div>
      ) : !loading && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-emerald-800">
            <CheckCircleIcon className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>
              Despliegue remoto listo en <strong>
                {provider === 'vercel' ? 'Vercel' : provider === 'github_markdown' ? 'Next.js / Markdown (GitHub → Vercel)' : 'GitHub Pages'}
              </strong> · Destino:{' '}
              <a href={publicSiteUrl} target="_blank" rel="noreferrer" className="underline font-mono">
                {publicSiteUrl}
              </a>
            </span>
          </div>
        </div>
      )}

      {msg && (
        <div className={`text-xs px-4 py-2.5 rounded-xl border ${
          msg.type === 'ok'
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-600 border-red-200'
        }`}>
          {msg.text}
        </div>
      )}

      {/* Formulario de Hosting y Dominio */}
      <form onSubmit={handleSave} className="card space-y-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <ServerIcon className="w-5 h-5 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">Proveedor de Hosting & Dominio</h2>
          </div>
          {(provider === 'github_pages' || provider === 'github_markdown') && !githubTokenSet && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              <ExclamationTriangleIcon className="w-3.5 h-3.5" />
              Falta GitHub Token en Integraciones
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Proveedor</label>
            <select
              className="input-field"
              value={provider}
              onChange={(e) => {
                const val = e.target.value
                setProvider(val)
                if (val === 'github_markdown' && githubBranch === 'gh-pages') setGithubBranch('main')
                if (val === 'github_pages' && githubBranch === 'main') setGithubBranch('gh-pages')
              }}
            >
              <option value="github_markdown">Next.js / Markdown Repo (GitHub → Vercel)</option>
              <option value="github_pages">GitHub Pages (HTML estático)</option>
              <option value="vercel">Vercel (Deploy Hook)</option>
            </select>
            <p className="text-[11px] text-muted mt-1">
              {provider === 'github_markdown'
                ? 'Exporta tus posts como archivos posts/{slug}.md en tu repo (ej. lolxde121/Blog_edev) y Vercel redespliega solo.'
                : provider === 'github_pages'
                  ? 'Sube los archivos HTML generados directo a una rama de tu repositorio.'
                  : 'Dispara un Deploy Hook en Vercel cada vez que publicas o actualizas un post.'}
            </p>
          </div>

          <div>
            <label className="label flex items-center gap-1">
              <GlobeAltIcon className="w-3.5 h-3.5" /> Dominio personalizado (opcional)
            </label>
            <input
              className="input-field"
              placeholder="blog.tudominio.com"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
            />
            <p className="text-[11px] text-muted mt-1">
              Si tienes dominio propio, configúralo aquí y en la sección Domains.
            </p>
          </div>

          {(provider === 'github_pages' || provider === 'github_markdown') ? (
            <>
              <div>
                <label className="label">Repositorio GitHub (usuario/repo)</label>
                <input
                  className="input-field font-mono text-xs"
                  placeholder={provider === 'github_markdown' ? 'lolxde121/Blog_edev' : 'mi-usuario/mi-blog'}
                  value={githubRepo}
                  onChange={(e) => setGithubRepo(e.target.value)}
                />
                <p className="text-[11px] text-muted mt-1">
                  Ejemplo: <code className="font-mono">{provider === 'github_markdown' ? 'lolxde121/Blog_edev' : 'usuario/mi-blog'}</code>.
                </p>
              </div>
              <div>
                <label className="label">Rama de despliegue</label>
                <input
                  className="input-field font-mono text-xs"
                  placeholder={provider === 'github_markdown' ? 'main' : 'gh-pages'}
                  value={githubBranch}
                  onChange={(e) => setGithubBranch(e.target.value)}
                />
                <p className="text-[11px] text-muted mt-1">
                  {provider === 'github_markdown'
                    ? 'Usa main (la rama que Vercel vigila para redesplegar tu blog).'
                    : 'En GitHub → Settings → Pages, selecciona esta misma rama como fuente.'}
                </p>
              </div>
            </>
          ) : (
            <div>
              <label className="label">Vercel Project ID</label>
              <input
                className="input-field font-mono text-xs"
                placeholder="prj_xxxxxxxxxxxx"
                value={vercelProj}
                onChange={(e) => setVercelProj(e.target.value)}
              />
              <p className="text-[11px] text-muted mt-1">
                Lo encuentras en Vercel → Project Settings → General.
              </p>
            </div>
          )}

          <div className="md:col-span-2">
            <label className="label">Webhook URL de Rebuild (recomendado para Vercel)</label>
            <input
              className="input-field font-mono text-xs"
              placeholder="https://api.vercel.com/v1/integrations/deploy/..."
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
            />
            <p className="text-[11px] text-muted mt-1">
              En Vercel: Project Settings → Git → Deploy Hooks. Cada publicación llamará a esta URL.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving || !isAdmin} className="btn-primary">
            {saving ? 'Guardando…' : 'Guardar configuración'}
          </button>
        </div>
      </form>

      {/* Historial de Builds */}
      <div className="card p-0 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Historial de Builds recientes</h2>
          <button onClick={loadData} className="text-xs text-muted hover:text-foreground flex items-center gap-1">
            <ArrowPathIcon className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refrescar
          </button>
        </div>
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-2">
            <RocketLaunchIcon className="w-8 h-8 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">No hay builds registrados todavía</p>
            <p className="text-xs text-muted max-w-md">
              Haz clic en <strong>Deploy Manual</strong> arriba o publica un artículo desde el editor para generar tu primer sitio estático.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary text-left">
                  <th className="px-4 py-2.5 text-xs font-semibold text-muted uppercase">ID</th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-muted uppercase">Estado</th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-muted uppercase">Disparado por</th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-muted uppercase hidden md:table-cell">Mensaje</th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-muted uppercase">Duración</th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-muted uppercase hidden sm:table-cell">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {history.map((b) => (
                  <tr key={b.id} className="hover:bg-secondary/50">
                    <td className="px-4 py-2.5 font-mono text-xs text-muted">#{b.id}</td>
                    <td className="px-4 py-2.5"><BuildStatusBadge status={b.status} /></td>
                    <td className="px-4 py-2.5 text-xs font-mono text-foreground">{b.triggered_by || 'manual'}</td>
                    <td className="px-4 py-2.5 text-xs text-muted hidden md:table-cell">{b.message || '—'}</td>
                    <td className="px-4 py-2.5 text-xs text-muted">{b.duration_ms ? `${b.duration_ms} ms` : '—'}</td>
                    <td className="px-4 py-2.5 text-xs text-muted hidden sm:table-cell">
                      {b.iniciado_en ? new Date(b.iniciado_en).toLocaleString('es') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
