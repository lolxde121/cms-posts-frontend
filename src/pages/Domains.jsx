/**
 * pages/Domains.jsx
 * Gestión de dominio personalizado y registros DNS conectados a SiteConfig.
 */
import { useEffect, useState } from 'react'
import { cmsApi } from '../api/config'
import { useAuth } from '../context/AuthContext'
import { GlobeAltIcon, CheckCircleIcon } from '@heroicons/react/24/outline'

export default function Domains() {
  const { isAdmin } = useAuth()
  const [customDomain, setCustomDomain] = useState('')
  const [siteUrl,      setSiteUrl]      = useState('')
  const [provider,     setProvider]     = useState('github_pages')
  const [saving,       setSaving]       = useState(false)
  const [msg,          setMsg]          = useState(null)

  useEffect(() => {
    cmsApi.get('/api/v1/admin/site/config')
      .then((res) => {
        setCustomDomain(res.data.custom_domain || '')
        setSiteUrl(res.data.site_url || '')
        setProvider(res.data.hosting_provider || 'github_pages')
      })
      .catch(() => {})
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!isAdmin) {
      setMsg({ type: 'error', text: 'Solo un ADMIN puede modificar el dominio.' })
      return
    }
    setSaving(true)
    setMsg(null)
    try {
      await cmsApi.patch('/api/v1/admin/site/config', {
        custom_domain: customDomain.trim(),
        site_url: siteUrl.trim(),
      })
      setMsg({ type: 'ok', text: 'Dominio guardado en la configuración del sitio ✓' })
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error?.message || 'Error al guardar dominio' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 animate-fadein">
      <div className="bg-surface border border-border rounded-2xl shadow-sm px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-foreground">Domains</h1>
          <p className="text-xs text-muted mt-0.5">
            Conecta un dominio personalizado y revisa los registros DNS requeridos
          </p>
        </div>
        {customDomain && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-200 px-3 py-1 rounded-full">
            <CheckCircleIcon className="w-4 h-4" /> {customDomain}
          </span>
        )}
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

      <form onSubmit={handleSave} className="card space-y-4">
        <div className="flex items-center gap-2">
          <GlobeAltIcon className="w-5 h-5 text-accent" />
          <h2 className="text-sm font-semibold text-foreground">Configuración de Dominio</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Dominio personalizado</label>
            <input
              className="input-field font-mono text-xs"
              placeholder="blog.tudominio.com"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
            />
          </div>
          <div>
            <label className="label">URL pública del sitio</label>
            <input
              className="input-field font-mono text-xs"
              placeholder="https://blog.tudominio.com"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-xl bg-secondary border border-border p-4 text-xs space-y-2">
          <p className="font-semibold text-foreground">Registro DNS recomendado ({provider === 'vercel' ? 'Vercel' : 'GitHub Pages'}):</p>
          <div className="font-mono text-muted flex flex-wrap gap-6">
            <span>TIPO: <strong className="text-foreground">CNAME</strong></span>
            <span>NOMBRE: <strong className="text-foreground">blog</strong></span>
            <span>VALOR: <strong className="text-foreground">{provider === 'vercel' ? 'cname.vercel-dns.com' : 'usuario.github.io'}</strong></span>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving || !isAdmin} className="btn-primary">
            {saving ? 'Guardando…' : 'Guardar dominio'}
          </button>
        </div>
      </form>
    </div>
  )
}
