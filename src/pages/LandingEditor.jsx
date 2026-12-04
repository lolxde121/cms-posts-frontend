/**
 * pages/LandingEditor.jsx
 * Editor completo del contenido de la Landing Page (Hero/Perfil, Estadísticas, Cursos y Proyectos).
 * Consume GET/PUT /api/v1/admin/site/landing y permite subir imagen de avatar con upload-image.
 */
import { useEffect, useRef, useState } from 'react'
import { cmsApi } from '../api/config'
import { useAuth } from '../context/AuthContext'
import {
  UserIcon, ChartBarIcon, AcademicCapIcon, FolderIcon, CalendarDaysIcon,
  PlusIcon, TrashIcon, ArrowTopRightOnSquareIcon,
  ArrowUpTrayIcon, CheckCircleIcon, SparklesIcon,
  ChevronUpIcon, ChevronDownIcon,
} from '@heroicons/react/24/outline'

const TABS = [
  { key: 'hero',     label: 'Perfil & Hero',  icon: UserIcon },
  { key: 'stats',    label: 'Estadísticas',   icon: ChartBarIcon },
  { key: 'courses',  label: 'Cursos',         icon: AcademicCapIcon },
  { key: 'projects', label: 'Proyectos',      icon: FolderIcon },
  { key: 'events',   label: 'Eventos',        icon: CalendarDaysIcon },
]

const EMPTY_COURSE = {
  id: '',
  title: '',
  issuer: '',
  category: 'web',
  badgeType: 'web',
  badgeLabel: 'Curso',
  date: '2026',
  description: '',
  topics: [],
  certificateUrl: '',
  details: [],
}

const EMPTY_PROJECT = {
  title: '',
  description: '',
  tags: [],
  links: [{ label: 'Repo ↗', url: 'https://github.com/lolxde121' }],
}

const EMPTY_EVENT = {
  title: '',
  organizer: '',
  location: '',
  date: '',
  type: 'Asistente',
  description: '',
  url: '',
  image_url: '',
}

export default function LandingEditor() {
  const { isAdmin } = useAuth()
  const avatarInputRef = useRef(null)

  const [tab, setTab]             = useState('hero')
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [uploading, setUploading] = useState(false)
  const [msg, setMsg]             = useState(null)
  const [openCourseIdx, setOpenCourseIdx] = useState(0)

  const [data, setData] = useState({
    hero_name: '',
    hero_role: '',
    hero_bio: '',
    avatar_url: '',
    email: '',
    github_url: '',
    blog_url: '',
    landing_url: '',
    stats: [],
    courses: [],
    projects: [],
    events: [],
  })

  const showMsg = (type, text) => {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 4500)
  }

  useEffect(() => {
    cmsApi.get('/api/v1/admin/site/landing')
      .then((res) => {
        if (res.data) setData(res.data)
      })
      .catch(() => showMsg('error', 'No se pudo cargar el contenido de la landing'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    if (!isAdmin) {
      showMsg('error', 'Solo un ADMIN puede guardar cambios en la landing.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...data,
        courses: data.courses.map((c, idx) => ({
          ...c,
          id: (c.id || '').trim() || `curso-${Date.now()}-${idx}`,
        })),
      }
      const res = await cmsApi.put('/api/v1/admin/site/landing', payload)
      setData(res.data)
      showMsg('ok', 'Landing actualizada en vivo ✓ (ya visible en tu sitio)')
    } catch (err) {
      showMsg('error', err.response?.data?.error?.message || 'Error al guardar la landing')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showMsg('error', 'Selecciona una imagen válida (PNG, JPG, WebP)')
      return
    }
    setUploading(true)
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const res = await cmsApi.post('/api/v1/admin/posts/upload-image', {
          filename: file.name,
          data_base64: reader.result,
        })
        setData((prev) => ({ ...prev, avatar_url: res.data.url }))
        showMsg('ok', 'Foto subida ✓ (recuerda Guardar cambios)')
      } catch (err) {
        showMsg('error', err.response?.data?.error?.message || 'Error al subir la foto')
      } finally {
        setUploading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const updateStat = (idx, key, value) => {
    setData((prev) => ({
      ...prev,
      stats: prev.stats.map((s, i) => (i === idx ? { ...s, [key]: value } : s)),
    }))
  }

  const updateCourse = (idx, key, value) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c, i) => (i === idx ? { ...c, [key]: value } : c)),
    }))
  }

  const updateProject = (idx, key, value) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) => (i === idx ? { ...p, [key]: value } : p)),
    }))
  }

  const updateProjectLink = (pIdx, lIdx, key, value) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) =>
        i === pIdx
          ? { ...p, links: (p.links || []).map((lnk, j) => (j === lIdx ? { ...lnk, [key]: value } : lnk)) }
          : p
      ),
    }))
  }

  const updateEvent = (idx, key, value) => {
    setData((prev) => ({
      ...prev,
      events: (prev.events || []).map((ev, i) => (i === idx ? { ...ev, [key]: value } : ev)),
    }))
  }

  const handleEventImageUpload = (idx, file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showMsg('error', 'Selecciona una imagen válida (PNG, JPG, WebP)')
      return
    }
    setUploading(true)
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const res = await cmsApi.post('/api/v1/admin/posts/upload-image', {
          filename: file.name,
          data_base64: reader.result,
        })
        updateEvent(idx, 'image_url', res.data.url)
        showMsg('ok', 'Imagen del evento subida ✓ (recuerda Guardar cambios)')
      } catch (err) {
        showMsg('error', err.response?.data?.error?.message || 'Error al subir imagen del evento')
      } finally {
        setUploading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="card text-center py-12 text-sm text-muted">Cargando editor de landing…</div>
      </div>
    )
  }

  const liveLandingUrl = data.landing_url || 'https://lolxde121.github.io/landing-edev/'

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5 animate-fadein">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <SparklesIcon className="w-5 h-5 text-accent" />
            Contenido de Landing Page
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Edita tu perfil, estadísticas, cursos y proyectos sin tocar código. Los cambios se reflejan en vivo en tu landing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={liveLandingUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary text-xs py-2 flex items-center gap-1.5"
          >
            <ArrowTopRightOnSquareIcon className="w-4 h-4" />
            Ver Landing
          </a>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !isAdmin}
            className="btn-primary text-xs py-2 flex items-center gap-1.5 disabled:opacity-60"
          >
            <CheckCircleIcon className="w-4 h-4" />
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </div>

      {msg && (
        <div className={`text-xs px-4 py-2.5 rounded-xl border font-semibold ${
          msg.type === 'ok'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-red-50 text-red-600 border-red-200'
        }`}>
          {msg.text}
        </div>
      )}

      {/* Pestañas */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-border rounded-2xl p-1.5 shadow-sm">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === key
                ? 'bg-accent text-white shadow-sm'
                : 'text-muted hover:text-foreground hover:bg-secondary'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Perfil & Hero */}
      {tab === 'hero' && (
        <div className="card space-y-5">
          <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-border">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
            />
            <img
              src={data.avatar_url?.startsWith('http') ? data.avatar_url : `${liveLandingUrl.replace(/\/$/, '')}/${(data.avatar_url || '').replace(/^\//, '')}`}
              alt={data.hero_name}
              className="w-16 h-16 rounded-2xl object-cover border border-border bg-secondary"
              onError={(e) => { e.currentTarget.style.opacity = '0.4' }}
            />
            <div className="flex-1 min-w-[200px] space-y-2">
              <label className="label mb-0">URL o ruta del Avatar</label>
              <div className="flex flex-wrap gap-2">
                <input
                  className="input-field flex-1 min-w-[200px]"
                  value={data.avatar_url}
                  onChange={(e) => setData({ ...data, avatar_url: e.target.value })}
                  placeholder="assets/mifotoV2.png o https://..."
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={uploading}
                  className="btn-secondary text-xs py-2 flex items-center gap-1.5"
                >
                  <ArrowUpTrayIcon className="w-4 h-4" />
                  {uploading ? 'Subiendo…' : 'Subir foto'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Nombre principal (Hero)</label>
              <input
                className="input-field"
                value={data.hero_name}
                onChange={(e) => setData({ ...data, hero_name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Rol / Subtítulo</label>
              <input
                className="input-field"
                value={data.hero_role}
                onChange={(e) => setData({ ...data, hero_role: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label">Biografía / Presentación</label>
            <textarea
              rows={3}
              className="input-field"
              value={data.hero_bio}
              onChange={(e) => setData({ ...data, hero_bio: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
            <div>
              <label className="label">Email de contacto (botón Email)</label>
              <input
                className="input-field"
                value={data.email}
                onChange={(e) => setData({ ...data, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label">URL de GitHub</label>
              <input
                className="input-field"
                value={data.github_url}
                onChange={(e) => setData({ ...data, github_url: e.target.value })}
              />
            </div>
            <div>
              <label className="label">URL del Blog (enlace Navbar/Footer)</label>
              <input
                className="input-field"
                value={data.blog_url}
                onChange={(e) => setData({ ...data, blog_url: e.target.value })}
              />
            </div>
            <div>
              <label className="label">URL pública de la Landing</label>
              <input
                className="input-field"
                value={data.landing_url}
                onChange={(e) => setData({ ...data, landing_url: e.target.value })}
                placeholder="https://lolxde121.github.io/landing-edev/"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Estadísticas */}
      {tab === 'stats' && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-foreground">Tarjetas de Estadísticas</h2>
              <p className="text-xs text-muted">Se muestran justo debajo del Hero en la landing.</p>
            </div>
            <button
              type="button"
              onClick={() => setData({ ...data, stats: [...data.stats, { num: '10+', label: 'Nuevo dato' }] })}
              className="btn-secondary text-xs py-1.5 flex items-center gap-1"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Agregar
            </button>
          </div>

          <div className="space-y-3">
            {data.stats.map((st, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-3 rounded-xl border border-border bg-secondary/40">
                <div className="sm:col-span-4">
                  <label className="label">Valor destacado</label>
                  <input
                    className="input-field"
                    value={st.num}
                    onChange={(e) => updateStat(idx, 'num', e.target.value)}
                    placeholder="6+"
                  />
                </div>
                <div className="sm:col-span-7">
                  <label className="label">Etiqueta</label>
                  <input
                    className="input-field"
                    value={st.label}
                    onChange={(e) => updateStat(idx, 'label', e.target.value)}
                    placeholder="Certificaciones"
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setData({ ...data, stats: data.stats.filter((_, i) => i !== idx) })}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Eliminar estadística"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Cursos y Certificaciones */}
      {tab === 'courses' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">
              Administra tus cursos y certificaciones ({data.courses.length} en total).
            </p>
            <button
              type="button"
              onClick={() => {
                const next = [...data.courses, { ...EMPTY_COURSE, id: `curso-${Date.now()}` }]
                setData({ ...data, courses: next })
                setOpenCourseIdx(next.length - 1)
              }}
              className="btn-secondary text-xs py-1.5 flex items-center gap-1"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Agregar curso
            </button>
          </div>

          {data.courses.map((course, idx) => {
            const isOpen = openCourseIdx === idx
            return (
              <div key={course.id || idx} className="card p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setOpenCourseIdx(isOpen ? -1 : idx)}
                    className="flex-1 text-left flex items-center gap-2 min-w-0"
                  >
                    {isOpen ? <ChevronUpIcon className="w-4 h-4 text-muted flex-shrink-0" /> : <ChevronDownIcon className="w-4 h-4 text-muted flex-shrink-0" />}
                    <span className="font-bold text-sm text-foreground truncate">
                      {course.title || 'Nuevo curso / certificación'}
                    </span>
                    <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full flex-shrink-0">
                      {course.badgeLabel || course.category}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setData({ ...data, courses: data.courses.filter((_, i) => i !== idx) })}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                    title="Eliminar curso"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>

                {isOpen && (
                  <div className="pt-3 border-t border-border space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="label">Título</label>
                        <input
                          className="input-field"
                          value={course.title}
                          onChange={(e) => updateCourse(idx, 'title', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="label">Institución / Emisor</label>
                        <input
                          className="input-field"
                          value={course.issuer}
                          onChange={(e) => updateCourse(idx, 'issuer', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="label">Fecha</label>
                        <input
                          className="input-field"
                          value={course.date}
                          onChange={(e) => updateCourse(idx, 'date', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="label">Etiqueta del Badge</label>
                        <input
                          className="input-field"
                          value={course.badgeLabel}
                          onChange={(e) => updateCourse(idx, 'badgeLabel', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="label">Tipo visual</label>
                        <select
                          className="input-field"
                          value={course.badgeType || 'web'}
                          onChange={(e) => updateCourse(idx, 'badgeType', e.target.value)}
                        >
                          <option value="cisco">Cisco / Redes</option>
                          <option value="web">Frontend & Web</option>
                          <option value="cloud">Cloud & DevOps</option>
                        </select>
                      </div>
                      <div>
                        <label className="label">URL del certificado (opcional)</label>
                        <input
                          className="input-field"
                          value={course.certificateUrl || ''}
                          onChange={(e) => updateCourse(idx, 'certificateUrl', e.target.value)}
                          placeholder="assets/certificado.pdf o https://..."
                        />
                      </div>
                    </div>

                    <div>
                      <label className="label">Descripción</label>
                      <textarea
                        rows={2}
                        className="input-field"
                        value={course.description}
                        onChange={(e) => updateCourse(idx, 'description', e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="label">Temas / Tags (separados por coma)</label>
                      <input
                        className="input-field"
                        value={(course.topics || []).join(', ')}
                        onChange={(e) => updateCourse(idx, 'topics', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
                      />
                    </div>

                    <div>
                      <label className="label">Competencias / Temario en el modal (una línea por punto)</label>
                      <textarea
                        rows={3}
                        className="input-field"
                        value={(course.details || []).join('\n')}
                        onChange={(e) => updateCourse(idx, 'details', e.target.value.split('\n').map((t) => t.trim()).filter(Boolean))}
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* TAB 4: Proyectos Destacados */}
      {tab === 'projects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">
              Administra las tarjetas de Proyectos Destacados de tu landing ({data.projects.length} proyectos).
            </p>
            <button
              type="button"
              onClick={() => setData({ ...data, projects: [...data.projects, { ...EMPTY_PROJECT, links: [...EMPTY_PROJECT.links] }] })}
              className="btn-secondary text-xs py-1.5 flex items-center gap-1"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Agregar proyecto
            </button>
          </div>

          {data.projects.map((proj, idx) => (
            <div key={idx} className="card space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-foreground">
                  {proj.title || `Proyecto #${idx + 1}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setData({ ...data, projects: data.projects.filter((_, i) => i !== idx) })}
                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  title="Eliminar proyecto"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="label">Nombre del proyecto</label>
                  <input
                    className="input-field"
                    value={proj.title}
                    onChange={(e) => updateProject(idx, 'title', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label">Tecnologías / Tags (separados por coma)</label>
                  <input
                    className="input-field"
                    value={(proj.tags || []).join(', ')}
                    onChange={(e) => updateProject(idx, 'tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
                  />
                </div>
              </div>

              <div>
                <label className="label">Descripción</label>
                <textarea
                  rows={2}
                  className="input-field"
                  value={proj.description}
                  onChange={(e) => updateProject(idx, 'description', e.target.value)}
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <label className="label mb-0">Enlaces del proyecto</label>
                  <button
                    type="button"
                    onClick={() => updateProject(idx, 'links', [...(proj.links || []), { label: 'Demo ↗', url: 'https://' }])}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    + Agregar enlace
                  </button>
                </div>
                {(proj.links || []).map((lnk, lIdx) => (
                  <div key={lIdx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      className="input-field sm:col-span-4"
                      value={lnk.label}
                      onChange={(e) => updateProjectLink(idx, lIdx, 'label', e.target.value)}
                      placeholder="Repo ↗"
                    />
                    <input
                      className="input-field sm:col-span-7"
                      value={lnk.url}
                      onChange={(e) => updateProjectLink(idx, lIdx, 'url', e.target.value)}
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={() => updateProject(idx, 'links', proj.links.filter((_, j) => j !== lIdx))}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg sm:col-span-1 justify-self-end"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: Eventos a los que asistí */}
      {tab === 'events' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">
              Agrega conferencias, meetups, hackathones o talleres a los que asististe ({(data.events || []).length} registrados).
            </p>
            <button
              type="button"
              onClick={() => setData({ ...data, events: [...(data.events || []), { ...EMPTY_EVENT }] })}
              className="btn-secondary text-xs py-1.5 flex items-center gap-1"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Agregar evento
            </button>
          </div>

          {(data.events || []).length === 0 ? (
            <div className="card text-center py-8 space-y-2">
              <p className="text-sm font-semibold text-foreground">Aún no has agregado eventos</p>
              <p className="text-xs text-muted">
                Mientras la lista esté vacía, la sección de Eventos permanecerá oculta en tu landing.
              </p>
            </div>
          ) : (
            (data.events || []).map((ev, idx) => (
              <div key={idx} className="card space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-foreground">
                    {ev.title || `Evento #${idx + 1}`}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setData({ ...data, events: (data.events || []).filter((_, i) => i !== idx) })}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                    title="Eliminar evento"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="label">Nombre del evento</label>
                    <input
                      className="input-field"
                      value={ev.title}
                      onChange={(e) => updateEvent(idx, 'title', e.target.value)}
                      placeholder="Ej. AWS Community Day México"
                    />
                  </div>
                  <div>
                    <label className="label">Organizador / Comunidad</label>
                    <input
                      className="input-field"
                      value={ev.organizer}
                      onChange={(e) => updateEvent(idx, 'organizer', e.target.value)}
                      placeholder="Ej. AWS User Group"
                    />
                  </div>
                  <div>
                    <label className="label">Fecha</label>
                    <input
                      className="input-field"
                      value={ev.date}
                      onChange={(e) => updateEvent(idx, 'date', e.target.value)}
                      placeholder="Ej. Nov 2026"
                    />
                  </div>
                  <div>
                    <label className="label">Lugar / Modalidad</label>
                    <input
                      className="input-field"
                      value={ev.location}
                      onChange={(e) => updateEvent(idx, 'location', e.target.value)}
                      placeholder="Ej. CDMX / Online"
                    />
                  </div>
                  <div>
                    <label className="label">Participación</label>
                    <select
                      className="input-field"
                      value={ev.type || 'Asistente'}
                      onChange={(e) => updateEvent(idx, 'type', e.target.value)}
                    >
                      <option value="Asistente">Asistente</option>
                      <option value="Ponente">Ponente</option>
                      <option value="Hackathon">Hackathon</option>
                      <option value="Taller">Taller</option>
                      <option value="Meetup">Meetup</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Enlace del evento (opcional)</label>
                    <input
                      className="input-field"
                      value={ev.url || ''}
                      onChange={(e) => updateEvent(idx, 'url', e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Descripción / Qué aprendiste</label>
                  <textarea
                    rows={2}
                    className="input-field"
                    value={ev.description}
                    onChange={(e) => updateEvent(idx, 'description', e.target.value)}
                    placeholder="Breve resumen de charlas, networking o temas del evento..."
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-border">
                  <label className="label mb-0">Foto del evento (opcional)</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      className="input-field flex-1 min-w-[200px]"
                      value={ev.image_url || ''}
                      onChange={(e) => updateEvent(idx, 'image_url', e.target.value)}
                      placeholder="https://... o sube una foto"
                    />
                    <label className="btn-secondary text-xs py-2 flex items-center gap-1.5 cursor-pointer">
                      <ArrowUpTrayIcon className="w-4 h-4" />
                      {uploading ? 'Subiendo…' : 'Subir foto'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleEventImageUpload(idx, e.target.files?.[0])}
                      />
                    </label>
                  </div>
                  {ev.image_url && (
                    <img
                      src={ev.image_url}
                      alt={ev.title}
                      className="h-28 w-48 object-cover rounded-xl border border-border"
                    />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
