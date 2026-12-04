/**
 * pages/Templates.jsx
 * Selector visual mejorado de plantillas estáticas con mini-maquetas reales
 * conectadas a api_cms (/api/v1/admin/site/templates).
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cmsApi, buildApi, BUILD_URL } from '../api/config'
import { useAuth } from '../context/AuthContext'
import {
  SwatchIcon, CheckCircleIcon, RocketLaunchIcon,
  SparklesIcon, ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline'

/* Mini-previsualizaciones visuales diferenciadas para cada plantilla */
function TemplatePreview({ id }) {
  if (id === 'landing') {
    return (
      <div className="h-44 rounded-xl bg-gradient-to-br from-slate-50 to-blue-50/60 border border-slate-200 p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <div className="h-2 w-14 bg-slate-300 rounded" />
          </div>
          <div className="flex gap-1.5">
            <div className="h-2 w-8 bg-slate-200 rounded" />
            <div className="h-4 w-12 bg-blue-600 rounded-md" />
          </div>
        </div>
        <div className="text-center space-y-1.5 my-1">
          <div className="h-3.5 w-3/4 mx-auto bg-slate-800 rounded" />
          <div className="h-2 w-2/3 mx-auto bg-slate-400 rounded" />
          <div className="pt-1 flex justify-center gap-2">
            <div className="h-5 w-20 bg-blue-600 rounded-lg" />
            <div className="h-5 w-16 bg-white border border-slate-200 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="h-9 bg-white rounded-lg border border-slate-200 p-1.5 space-y-1">
            <div className="w-2.5 h-2.5 rounded bg-blue-100" />
            <div className="h-1.5 w-full bg-slate-200 rounded" />
          </div>
          <div className="h-9 bg-white rounded-lg border border-slate-200 p-1.5 space-y-1">
            <div className="w-2.5 h-2.5 rounded bg-emerald-100" />
            <div className="h-1.5 w-full bg-slate-200 rounded" />
          </div>
          <div className="h-9 bg-white rounded-lg border border-slate-200 p-1.5 space-y-1">
            <div className="w-2.5 h-2.5 rounded bg-amber-100" />
            <div className="h-1.5 w-full bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (id === 'magazine') {
    return (
      <div className="h-44 rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="h-2.5 w-20 bg-slate-800 rounded" />
          <div className="flex gap-1.5">
            <div className="h-2 w-7 bg-slate-300 rounded" />
            <div className="h-2 w-7 bg-slate-300 rounded" />
            <div className="h-2 w-7 bg-slate-300 rounded" />
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2.5 flex-1 pt-2.5">
          <div className="col-span-3 bg-white rounded-lg border border-slate-200 p-2 flex flex-col justify-between">
            <div className="h-14 rounded bg-gradient-to-r from-blue-500/15 to-indigo-500/15 border border-blue-100" />
            <div className="space-y-1 pt-1.5">
              <div className="h-2.5 w-4/5 bg-slate-800 rounded" />
              <div className="h-1.5 w-full bg-slate-300 rounded" />
            </div>
          </div>
          <div className="col-span-2 flex flex-col gap-2">
            <div className="flex-1 bg-white rounded-lg border border-slate-200 p-2 space-y-1">
              <div className="h-2 w-3/4 bg-slate-700 rounded" />
              <div className="h-1.5 w-full bg-slate-300 rounded" />
            </div>
            <div className="flex-1 bg-white rounded-lg border border-slate-200 p-2 space-y-1">
              <div className="h-2 w-2/3 bg-slate-700 rounded" />
              <div className="h-1.5 w-full bg-slate-300 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (id === 'portfolio') {
    return (
      <div className="h-44 rounded-xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-16 bg-white/90 rounded" />
          <div className="h-4 w-14 bg-blue-500 rounded-full" />
        </div>
        <div className="space-y-1">
          <div className="h-3 w-1/2 bg-white rounded" />
          <div className="h-2 w-2/3 bg-slate-400 rounded" />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="h-16 rounded-lg bg-slate-800 border border-slate-700 p-2 flex flex-col justify-end">
            <div className="h-2 w-2/3 bg-blue-400 rounded mb-1" />
            <div className="h-1.5 w-1/2 bg-slate-500 rounded" />
          </div>
          <div className="h-16 rounded-lg bg-slate-800 border border-slate-700 p-2 flex flex-col justify-end">
            <div className="h-2 w-2/3 bg-emerald-400 rounded mb-1" />
            <div className="h-1.5 w-1/2 bg-slate-500 rounded" />
          </div>
        </div>
      </div>
    )
  }

  /* minimal / blog por defecto */
  return (
    <div className="h-44 rounded-xl bg-white border border-slate-200 p-4 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div className="h-2.5 w-16 bg-slate-800 rounded" />
        <div className="h-2 w-10 bg-blue-500 rounded" />
      </div>
      <div className="max-w-[85%] mx-auto w-full space-y-2 py-1">
        <div className="h-1.5 w-16 bg-blue-500 rounded" />
        <div className="h-3.5 w-4/5 bg-slate-900 rounded" />
        <div className="h-2 w-full bg-slate-200 rounded" />
        <div className="h-2 w-11/12 bg-slate-200 rounded" />
        <div className="h-8 w-full bg-slate-50 border border-slate-200 rounded-lg mt-1" />
      </div>
    </div>
  )
}

const TEMPLATE_EXTRAS = {
  minimal:   { badge: 'Lectura enfocada', tags: ['Tipografía limpia', 'Carga instantánea', 'SEO Ready'] },
  landing:   { badge: 'Alta conversión',  tags: ['Hero + CTA', 'Tarjetas de producto', 'Responsive'] },
  magazine:  { badge: 'Editorial Grid',   tags: ['Multi-columna', 'Destacados', 'Categorías'] },
  portfolio: { badge: 'Showcase Oscuro',  tags: ['Proyectos', 'Alto contraste', 'Moderno'] },
}

export default function Templates() {
  const { isAdmin } = useAuth()
  const [templates, setTemplates] = useState([])
  const [selected,  setSelected]  = useState('minimal')
  const [loading,   setLoading]   = useState(true)
  const [saving,    setSaving]    = useState(false)
  const [msg,       setMsg]       = useState(null)

  useEffect(() => {
    Promise.all([
      cmsApi.get('/api/v1/admin/site/templates'),
      cmsApi.get('/api/v1/admin/site/config'),
    ]).then(([tRes, cRes]) => {
      setTemplates(tRes.data.items || [])
      if (cRes.data?.default_template) setSelected(cRes.data.default_template)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleSelect = async (tplId) => {
    if (!isAdmin) {
      setMsg({ type: 'error', text: 'Solo un ADMIN puede cambiar la plantilla por defecto.' })
      return
    }
    setSaving(true)
    setMsg(null)
    try {
      await cmsApi.patch('/api/v1/admin/site/config', { default_template: tplId })
      setSelected(tplId)
      await buildApi.post('/api/v1/build/trigger', { triggered_by: `template:${tplId}` }).catch(() => {})
      setMsg({ type: 'ok', text: `Plantilla "${tplId}" activada y sitio reconstruido ✓` })
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error?.message || 'Error al guardar plantilla' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6 animate-fadein">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Templates & Landing</h1>
          <p className="text-sm text-muted mt-0.5">
            Elige el diseño visual base para tu sitio estático generado
          </p>
        </div>
        <div className="flex items-center gap-2">
          {msg && (
            <span className={`text-xs px-3 py-1.5 rounded-xl border font-semibold ${
              msg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-red-50 text-red-600 border-red-200'
            }`}>
              {msg.text}
            </span>
          )}
          <Link to="/landing" className="btn-primary text-xs py-2 flex items-center gap-1.5">
            <SparklesIcon className="w-4 h-4" />
            Editar contenido de Landing
          </Link>
          <a
            href={`${BUILD_URL}/site/`}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary text-xs py-2 flex items-center gap-1.5"
          >
            <ArrowTopRightOnSquareIcon className="w-4 h-4" />
            Ver sitio actual
          </a>
        </div>
      </div>

      {loading ? (
        <div className="card text-center py-12 text-sm text-muted">Cargando plantillas…</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {templates.map((tpl) => {
            const active = selected === tpl.id
            const extra = TEMPLATE_EXTRAS[tpl.id] || TEMPLATE_EXTRAS.minimal
            return (
              <div
                key={tpl.id}
                className={`card p-5 transition-all flex flex-col justify-between gap-4 ${
                  active
                    ? 'border-accent ring-2 ring-accent/20 shadow-md'
                    : 'hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div className="space-y-4">
                  <div className="relative">
                    <TemplatePreview id={tpl.id} />
                    {active && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-accent px-2.5 py-1 rounded-full shadow-sm">
                        <CheckCircleIcon className="w-3.5 h-3.5" /> Activa
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                        <SwatchIcon className="w-4 h-4 text-accent flex-shrink-0" />
                        {tpl.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                        <SparklesIcon className="w-3 h-3" />
                        {extra.badge}
                      </span>
                    </div>

                    <p className="text-xs text-muted leading-relaxed">{tpl.description}</p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {extra.tags.map((tag) => (
                        <span key={tag} className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono text-muted uppercase">{tpl.category || tpl.id}</span>
                  <button
                    onClick={() => handleSelect(tpl.id)}
                    disabled={saving || active}
                    className={
                      active
                        ? 'btn-secondary text-xs py-1.5 opacity-70 cursor-default'
                        : 'btn-primary text-xs py-1.5 flex items-center gap-1.5'
                    }
                  >
                    {!active && <RocketLaunchIcon className="w-3.5 h-3.5" />}
                    {active ? 'Plantilla seleccionada' : 'Usar esta plantilla'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
