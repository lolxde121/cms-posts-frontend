/**
 * pages/PostEditor.jsx
 * Editor completo responsive sin modo Split (solo Editor | Live Preview):
 * - Subida de imagen de portada desde archivo local (upload-image)
 * - Barra de formato sin emojis con iconos reales y descripción de cada botón
 * - Metadatos agrupados y dropdowns estilizados
 */
import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { cmsApi, buildApi, metricsApi, BUILD_URL } from '../api/config'
import {
  EyeIcon, PencilSquareIcon, ArchiveBoxIcon, ArrowUturnLeftIcon,
  RocketLaunchIcon, ChevronUpIcon, ChevronDownIcon,
  PhotoIcon, GlobeAltIcon, ClockIcon, AdjustmentsHorizontalIcon,
  ArrowTopRightOnSquareIcon, CodeBracketIcon, ListBulletIcon,
  LinkIcon, ChatBubbleBottomCenterTextIcon, TrashIcon, ArrowUpTrayIcon
} from '@heroicons/react/24/outline'

/* ── Convierte Markdown básico a HTML ───────────────────────────────── */
function mdToHtml(text) {
  if (!text) return ''
  const codeBlocks = []
  let p = text.replace(/```([\w.-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const esc = code.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const hdr = lang ? `<div class="text-[11px] font-mono text-slate-400 px-4 pt-3 pb-1">${lang}</div>` : ''
    const html = `<div class="my-4 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">${hdr}<pre class="px-4 py-3 text-xs font-mono text-slate-700 overflow-x-auto leading-relaxed"><code>${esc}</code></pre></div>`
    codeBlocks.push(html)
    return `@@CB_${codeBlocks.length - 1}@@`
  })
  p = p
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-bold text-slate-800 mt-5 mb-1.5">$1</h3>')
    .replace(/^## (.+)$/gm,  '<h2 class="text-lg font-bold text-slate-900 mt-6 mb-2">$1</h2>')
    .replace(/^# (.+)$/gm,   '<h1 class="text-2xl font-bold text-slate-900 mt-6 mb-3">$1</h1>')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="rounded-xl border border-slate-200 my-4 max-h-80 object-cover" />')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer" class="text-blue-600 underline">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
    .replace(/\*(.+?)\*/g,     '<em class="italic text-slate-700">$1</em>')
    .replace(/`([^`]+)`/g,     '<code class="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-xs font-mono text-slate-700">$1</code>')
    .replace(/^> (.+)$/gm,     '<blockquote class="border-l-2 border-blue-500 pl-4 italic text-slate-600 my-4 py-1">$1</blockquote>')
    .replace(/^[-*] (.+)$/gm,  '<li class="ml-5 list-disc my-1 text-slate-700">$1</li>')
    .replace(/\n\n/g,          '</p><p class="mb-3 leading-relaxed text-slate-700">')
  p = `<p class="mb-3 leading-relaxed text-slate-700">${p}</p>`
  codeBlocks.forEach((block, i) => { p = p.replace(`@@CB_${i}@@`, block) })
  return p
}

const TEMPLATE_LABELS = {
  minimal:   'Minimalist Blog',
  blog:      'Minimalist Blog',
  landing:   'Landing Page',
  magazine:  'Digital Magazine',
  portfolio: 'Portfolio',
}

export default function PostEditor() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const isNew    = !id

  /* ── Estado del post ─────────────────────────── */
  const [titulo,      setTitulo]      = useState('')
  const [subtitulo,   setSubtitulo]   = useState('')
  const [slug,        setSlug]        = useState('')
  const [cuerpo,      setCuerpo]      = useState('')
  const [autorId,     setAutorId]     = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [coverImage,  setCoverImage]  = useState('')
  const [seoTags,     setSeoTags]     = useState('')
  const [seoDesc,     setSeoDesc]     = useState('')
  const [template,    setTemplate]    = useState('minimal')
  const [estado,      setEstado]      = useState('BORRADOR')
  const [publicadoEn, setPublicadoEn] = useState(null)

  /* ── Datos auxiliares y UI ───────────────────── */
  const [authors,    setAuthors]    = useState([])
  const [categories, setCategories] = useState([])
  const [siteConfig, setSiteConfig] = useState(null)
  const [postViews,  setPostViews]  = useState(0)
  const [lastDeploy, setLastDeploy] = useState('—')
  const [loading,    setLoading]    = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [uploading,  setUploading]  = useState(false)
  const [msg,        setMsg]        = useState(null)
  const [view,       setView]       = useState('editor')  // Solo 'editor' | 'preview'
  const [metaOpen,   setMetaOpen]   = useState(true)
  const [toolHint,   setToolHint]   = useState('Selecciona texto o haz clic en un botón para dar formato a tu artículo')

  const fileInputRef = useRef(null)
  const textareaRef  = useRef(null)

  useEffect(() => {
    Promise.all([
      cmsApi.get('/api/v1/admin/authors?limit=100'),
      cmsApi.get('/api/v1/admin/categories?limit=100'),
      cmsApi.get('/api/v1/admin/site/config'),
      buildApi.get('/api/v1/build/history?limit=1'),
    ]).then(([aRes, cRes, cfgRes, bRes]) => {
      const authList = aRes.data.items || []
      const catList  = cRes.data.items || []
      setAuthors(authList)
      setCategories(catList)
      setSiteConfig(cfgRes.data)
      if (isNew) {
        if (authList[0]) setAutorId(String(authList[0].autor_id))
        if (catList[0])  setCategoriaId(String(catList[0].categoria_id))
      }
      const lastB = bRes.data?.items?.[0]
      if (lastB?.iniciado_en) {
        setLastDeploy(new Date(lastB.iniciado_en).toLocaleDateString('es', {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        }))
      }
    }).catch(() => {})

    if (!isNew) {
      setLoading(true)
      Promise.all([
        cmsApi.get(`/api/v1/admin/posts/${id}`),
        metricsApi.get(`/api/v1/metrics/posts/${id}`).catch(() => ({ data: { total_visitas: 0 } })),
      ]).then(([res, mRes]) => {
        const p = res.data
        setTitulo(p.titulo || '')
        setSubtitulo(p.subtitulo || '')
        setSlug(p.slug || '')
        setCuerpo(p.cuerpo || '')
        setAutorId(String(p.autor_id || ''))
        setCategoriaId(String(p.categoria_id || ''))
        setCoverImage(p.cover_image || '')
        setSeoTags(p.seo_tags || '')
        setSeoDesc(p.seo_description || '')
        setTemplate(p.template || 'minimal')
        setEstado(p.estado || 'BORRADOR')
        setPublicadoEn(p.publicado_en || null)
        setPostViews(mRes.data?.total_visitas ?? 0)
      })
      .catch(() => setMsg({ type: 'error', text: 'No se pudo cargar el post' }))
      .finally(() => setLoading(false))
    }
  }, [id, isNew])

  useEffect(() => {
    if (isNew && titulo) {
      const s = titulo
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 160)
      setSlug(s)
    }
  }, [titulo, isNew])

  const showMsg = (type, text, action = null) => {
    setMsg({ type, text, action })
    setTimeout(() => setMsg(null), action ? 7000 : 4000)
  }

  /* ── Subir imagen de portada desde archivo local ─────────────────── */
  const handleFileUpload = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showMsg('error', 'Selecciona un archivo de imagen válido (PNG, JPG, WebP)')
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
        setCoverImage(res.data.url)
        if (!isNew) {
          await cmsApi.patch(`/api/v1/admin/posts/${id}/cover`, { cover_image: res.data.url })
        }
        showMsg('ok', 'Imagen de portada subida ✓')
      } catch (err) {
        showMsg('error', err.response?.data?.error?.message || 'Error al subir la imagen')
      } finally {
        setUploading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (isNew) {
        const res = await cmsApi.post('/api/v1/admin/posts', {
          titulo, subtitulo, slug, cuerpo,
          autor_id: parseInt(autorId), categoria_id: parseInt(categoriaId),
          seo_tags: seoTags, seo_description: seoDesc, template,
          cover_image: coverImage || null,
        })
        showMsg('ok', 'Borrador guardado ✓')
        navigate(`/posts/${res.data.post_id}`, { replace: true })
        return res.data.post_id
      } else {
        await cmsApi.put(`/api/v1/admin/posts/${id}`, {
          titulo, subtitulo, cuerpo,
          autor_id: parseInt(autorId), categoria_id: parseInt(categoriaId),
          seo_tags: seoTags, seo_description: seoDesc, template,
          cover_image: coverImage || null,
        })
        showMsg('ok', 'Cambios guardados ✓')
        return id
      }
    } catch (err) {
      showMsg('error', err.response?.data?.error?.message || 'Error al guardar')
      return null
    } finally { setSaving(false) }
  }

  const handleDeployPublish = async () => {
    setSaving(true)
    try {
      let targetId = id
      if (isNew) {
        const res = await cmsApi.post('/api/v1/admin/posts', {
          titulo, subtitulo, slug, cuerpo,
          autor_id: parseInt(autorId), categoria_id: parseInt(categoriaId),
          seo_tags: seoTags, seo_description: seoDesc, template,
          cover_image: coverImage || null,
        })
        targetId = res.data.post_id
      } else {
        await cmsApi.put(`/api/v1/admin/posts/${targetId}`, {
          titulo, subtitulo, cuerpo,
          autor_id: parseInt(autorId), categoria_id: parseInt(categoriaId),
          seo_tags: seoTags, seo_description: seoDesc, template,
          cover_image: coverImage || null,
        })
      }

      if (estado !== 'PUBLICADO') {
        await cmsApi.post(`/api/v1/admin/posts/${targetId}/publish`)
        setEstado('PUBLICADO')
        setPublicadoEn(new Date().toISOString())
      }

      await buildApi.post('/api/v1/build/trigger', {
        triggered_by: slug || `post-${targetId}`,
        provider: siteConfig?.hosting_provider || 'github_pages',
      }).catch(() => {})

      setLastDeploy('justo ahora')
      const hasRemote =
        ((siteConfig?.hosting_provider === 'github_pages' || siteConfig?.hosting_provider === 'github_markdown') && siteConfig?.github_repo?.includes('/') && siteConfig?.github_token_set) ||
        (siteConfig?.hosting_provider === 'vercel' && (siteConfig?.rebuild_webhook_url || (siteConfig?.vercel_project_id && siteConfig?.vercel_token_set)))
      if (hasRemote) {
        showMsg('ok', 'Publicado y enviado a producción ✓')
      } else {
        showMsg(
          'ok',
          'Publicado localmente (localhost:8002/site). Para publicar en internet:',
          { label: 'Configurar Hosting →', to: '/hosting' }
        )
      }
      if (isNew) navigate(`/posts/${targetId}`, { replace: true })
    } catch (err) {
      showMsg('error', err.response?.data?.error?.message || 'Error al publicar')
    } finally { setSaving(false) }
  }

  const handleUnpublish = async () => {
    setSaving(true)
    try {
      await cmsApi.post(`/api/v1/admin/posts/${id}/unpublish`)
      setEstado('BORRADOR')
      showMsg('ok', 'Post pasado a Borrador ✓')
    } catch (err) {
      showMsg('error', err.response?.data?.error?.message || 'Error al despublicar')
    } finally { setSaving(false) }
  }

  const handleArchive = async () => {
    if (!window.confirm('¿Archivar este post? No podrá editarse después.')) return
    setSaving(true)
    try {
      await cmsApi.post(`/api/v1/admin/posts/${id}/archive`)
      setEstado('ARCHIVADO')
      showMsg('ok', 'Post archivado ✓')
    } catch (err) {
      showMsg('error', err.response?.data?.error?.message || 'Error al archivar')
    } finally { setSaving(false) }
  }

  /* ── Insertar formato Markdown ───────────────────────────────────── */
  const insertMd = (before, after = '', placeholder = 'texto') => {
    const ta = textareaRef.current
    if (!ta) return
    const start = ta.selectionStart
    const end   = ta.selectionEnd
    const sel   = cuerpo.slice(start, end)
    const content = sel || placeholder
    const newText = cuerpo.slice(0, start) + before + content + after + cuerpo.slice(end)
    setCuerpo(newText)
    setTimeout(() => {
      ta.focus()
      ta.setSelectionRange(start + before.length, start + before.length + content.length)
    }, 10)
  }

  const toolbarOptions = [
    { label: 'H1',      desc: 'H1: Título principal del artículo',           action: () => insertMd('# ', '', 'Título principal'),       cls: 'font-bold' },
    { label: 'H2',      desc: 'H2: Subtítulo de sección importante',         action: () => insertMd('## ', '', 'Subtítulo'),             cls: 'font-bold' },
    { label: 'H3',      desc: 'H3: Subtítulo secundario o apartado',         action: () => insertMd('### ', '', 'Apartado'),             cls: 'font-semibold' },
    { label: 'Negrita', desc: 'Negrita: Resalta palabras clave (**texto**)', action: () => insertMd('**', '**', 'texto en negrita'),   cls: 'font-bold' },
    { label: 'Cursiva', desc: 'Cursiva: Énfasis o términos (*texto*)',       action: () => insertMd('*', '*', 'texto en cursiva'),     cls: 'italic' },
    { label: 'Código',  desc: 'Código: Bloque de código con sintaxis',       action: () => insertMd('\n```js\n', '\n```\n', 'console.log("Hola");'), icon: CodeBracketIcon },
    { label: 'Cita',    desc: 'Cita: Destaca una frase o referencia (>)',    action: () => insertMd('> ', '', 'Frase destacada'),        icon: ChatBubbleBottomCenterTextIcon },
    { label: 'Lista',   desc: 'Lista: Agrega viñetas ordenadas (- elemento)',action: () => insertMd('\n- ', '', 'Elemento de lista'),   icon: ListBulletIcon },
    { label: 'Enlace',  desc: 'Enlace: Inserta un link clickable',           action: () => insertMd('[', '](https://ejemplo.com)', 'texto del enlace'), icon: LinkIcon },
    { label: 'Imagen',  desc: 'Imagen: Inserta una imagen dentro del texto', action: () => insertMd('![descripción](', ')', 'https://...'), icon: PhotoIcon },
  ]

  if (loading) return (
    <div className="bg-white border border-slate-200 rounded-2xl h-full flex items-center justify-center">
      <p className="text-sm text-slate-400">Cargando post…</p>
    </div>
  )

  const isArchived  = estado === 'ARCHIVADO'
  const isPublished = estado === 'PUBLICADO'
  const catName     = categories.find(c => String(c.categoria_id) === categoriaId)?.nombre || 'General'
  const buildLocalUrl = `${BUILD_URL}/site/posts/${slug || 'nuevo-post'}.html`
  const publishedUrl = (() => {
    if (siteConfig?.custom_domain?.trim())
      return `https://${siteConfig.custom_domain.trim().replace(/\/$/, '')}/posts/${slug || 'nuevo-post'}.html`
    if (siteConfig?.hosting_provider === 'github_pages' && siteConfig?.github_repo?.includes('/') && siteConfig?.github_token_set) {
      const [owner, repo] = siteConfig.github_repo.trim().split('/')
      return `https://${owner}.github.io/${repo}/posts/${slug || 'nuevo-post'}.html`
    }
    return buildLocalUrl
  })()
  const siteHost  = publishedUrl.replace(/^https?:\/\//, '')
  const dateLabel = (publicadoEn ? new Date(publicadoEn) : new Date())
    .toLocaleDateString('es-MX', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()
  const templateLabel = TEMPLATE_LABELS[template] || 'Minimalist Blog'

  const StatePill = () => {
    if (isPublished) return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        PUBLICADO
      </span>
    )
    if (isArchived) return <span className="badge-archivado">ARCHIVADO</span>
    return <span className="badge-borrador">BORRADOR</span>
  }

  return (
    <div className="flex flex-col h-full gap-3 min-w-0">
      {/* ── Cabecera responsive ───────────────────────────────────────────── */}
      <header className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 sm:px-5 py-3 flex-shrink-0 flex flex-wrap items-center justify-between gap-3">
        {/* Izquierda: breadcrumb + estado */}
        <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
          <button onClick={() => navigate('/posts')} className="text-slate-500 hover:text-slate-800 transition-colors font-semibold">
            ← Posts
          </button>
          <span className="text-slate-300">/</span>
          <span className="font-bold text-slate-800 truncate">{isNew ? 'Nuevo Post' : 'Editar Post'}</span>
          <StatePill />
        </div>

        {/* Centro: Selector Editor | Live Preview (sin Split) */}
        <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1 flex-shrink-0">
          {[
            { key: 'editor',  label: 'Editor',       icon: PencilSquareIcon },
            { key: 'preview', label: 'Live Preview', icon: EyeIcon          },
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                view === key
                  ? 'bg-white shadow-sm text-slate-900 border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* Derecha: botones de acción */}
        <div className="flex flex-wrap items-center gap-2">
          {!isArchived && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              {saving ? 'Guardando…' : 'Guardar borrador'}
            </button>
          )}

          {!isArchived && isPublished && !isNew && (
            <>
              <button onClick={handleUnpublish} disabled={saving} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                <ArrowUturnLeftIcon className="w-3.5 h-3.5" />
                Despublicar
              </button>
              <button onClick={handleArchive} disabled={saving} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                <ArchiveBoxIcon className="w-3.5 h-3.5" />
                Archivar
              </button>
            </>
          )}

          {!isArchived && (
            <button
              onClick={handleDeployPublish}
              disabled={saving}
              className="btn-primary text-xs py-1.5 px-3.5 flex items-center gap-1.5"
            >
              <RocketLaunchIcon className="w-3.5 h-3.5" />
              {saving ? 'Publicando…' : isPublished ? 'Actualizar & Deploy' : 'Deploy & Publish'}
            </button>
          )}
        </div>
      </header>

      {msg && (
        <div className={`text-xs px-4 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 font-semibold flex-shrink-0 ${
          msg.type === 'ok'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-red-50 text-red-600 border-red-200'
        }`}>
          <span>{msg.text}</span>
          {msg.action && (
            <Link to={msg.action.to} className="underline font-bold hover:text-emerald-900">
              {msg.action.label}
            </Link>
          )}
        </div>
      )}

      {/* ── Cuerpo principal (Editor o Live Preview a ancho completo) ────── */}
      {view === 'editor' ? (
        <section className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-y-auto min-w-0">

          {/* Post Metadata (acordeón gris responsive) */}
          <div className="border-b border-slate-200 bg-slate-50 flex-shrink-0">
            <button
              type="button"
              onClick={() => setMetaOpen(!metaOpen)}
              className="w-full flex items-center justify-between px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <span className="flex items-center gap-2">
                <AdjustmentsHorizontalIcon className="w-4 h-4 text-slate-500" />
                Post Metadata
                <span className="font-medium text-slate-400 hidden sm:inline">· {templateLabel}</span>
              </span>
              {metaOpen ? <ChevronUpIcon className="w-4 h-4 text-slate-400" /> : <ChevronDownIcon className="w-4 h-4 text-slate-400" />}
            </button>

            {metaOpen && (
              <div className="px-4 pb-4 pt-1 bg-slate-50 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="bg-white rounded-xl p-3 border border-slate-200">
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wide block mb-1.5">Slug URL</label>
                  <input
                    className="input-field font-mono text-xs py-1.5"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    disabled={!isNew || isArchived}
                    placeholder="mi-post-url"
                  />
                </div>

                <div className="bg-white rounded-xl p-3 border border-slate-200">
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wide block mb-1.5">Template</label>
                  <select
                    className="input-field text-xs py-1.5"
                    value={template}
                    onChange={(e) => setTemplate(e.target.value)}
                    disabled={isArchived}
                  >
                    <option value="minimal">Minimalist Blog</option>
                    <option value="landing">Landing Page</option>
                    <option value="magazine">Digital Magazine</option>
                    <option value="portfolio">Portfolio</option>
                  </select>
                </div>

                <div className="bg-white rounded-xl p-3 border border-slate-200">
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wide block mb-1.5">SEO Tags</label>
                  <input
                    className="input-field text-xs py-1.5"
                    value={seoTags}
                    onChange={(e) => setSeoTags(e.target.value)}
                    disabled={isArchived}
                    placeholder="nextjs, react, blog"
                  />
                </div>

                <div className="bg-white rounded-xl p-3 border border-slate-200">
                  <label className="text-[11px] text-slate-500 font-bold uppercase tracking-wide block mb-1.5">Autor & Categoría</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      className="input-field text-xs py-1.5"
                      value={autorId}
                      onChange={(e) => setAutorId(e.target.value)}
                      disabled={isArchived}
                    >
                      {authors.map(a => <option key={a.autor_id} value={a.autor_id}>{a.nombre}</option>)}
                    </select>
                    <select
                      className="input-field text-xs py-1.5"
                      value={categoriaId}
                      onChange={(e) => setCategoriaId(e.target.value)}
                      disabled={isArchived}
                    >
                      {categories.map(c => <option key={c.categoria_id} value={c.categoria_id}>{c.nombre}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Imagen de Portada: subida desde archivo local */}
          <div className="border-b border-slate-200 bg-slate-50/50 px-5 py-3 flex-shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
            {coverImage ? (
              <div className="flex flex-wrap items-center gap-4">
                <img src={coverImage} alt="Portada" className="h-20 w-36 object-cover rounded-xl border border-slate-200 bg-white" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800">Imagen de portada cargada</p>
                  <p className="text-[11px] text-slate-400 truncate font-mono mt-0.5">{coverImage}</p>
                  {!isArchived && (
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="btn-secondary text-xs py-1 px-2.5 flex items-center gap-1"
                      >
                        <ArrowUpTrayIcon className="w-3.5 h-3.5" />
                        {uploading ? 'Subiendo…' : 'Cambiar archivo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoverImage('')}
                        className="text-xs text-red-600 hover:underline flex items-center gap-1 px-2 py-1"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                        Quitar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => !isArchived && fileInputRef.current?.click()}
                disabled={isArchived || uploading}
                className="w-full rounded-xl border-2 border-dashed border-slate-300 hover:border-blue-400 bg-white py-3.5 px-4 flex items-center justify-center gap-3 transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <ArrowUpTrayIcon className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-800">
                    {uploading ? 'Subiendo imagen…' : 'Subir imagen de portada desde tu computadora'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Haz clic para seleccionar un archivo PNG, JPG o WebP (máx. 5 MB)
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* Título y subtítulo */}
          <div className="px-5 sm:px-8 pt-5 pb-3 space-y-1.5 border-b border-slate-100">
            <input
              className="w-full text-2xl sm:text-3xl font-extrabold text-slate-900 placeholder-slate-300 bg-transparent outline-none leading-tight"
              placeholder="Título del artículo…"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              disabled={isArchived}
            />
            <input
              className="w-full text-sm sm:text-base font-medium text-slate-500 placeholder-slate-300 bg-transparent outline-none"
              placeholder="Subtítulo o descripción breve del post…"
              value={subtitulo}
              onChange={(e) => setSubtitulo(e.target.value)}
              disabled={isArchived}
            />
          </div>

          {/* Barra de herramientas SIN emojis + explicación de cada opción */}
          {!isArchived && (
            <div className="px-5 sm:px-8 py-2.5 border-b border-slate-200 bg-slate-50/70 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1">
                {toolbarOptions.map(({ label, desc, action, cls = '', icon: Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={action}
                    onMouseEnter={() => setToolHint(desc)}
                    title={desc}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-colors shadow-xs ${cls}`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 font-medium">{toolHint}</p>
            </div>
          )}

          {/* Área de escritura amplia */}
          <div className="flex-1 min-h-[340px]">
            <textarea
              ref={textareaRef}
              className="w-full h-full min-h-[340px] resize-none px-5 sm:px-8 py-5 text-sm sm:text-base font-normal text-slate-800 leading-relaxed bg-transparent outline-none placeholder-slate-300"
              placeholder={`Escribe tu contenido en Markdown aquí…\n\nUsa los botones de arriba para agregar títulos (H1, H2, H3), negritas, listas, citas o bloques de código.`}
              value={cuerpo}
              onChange={(e) => setCuerpo(e.target.value)}
              disabled={isArchived}
            />
          </div>
        </section>
      ) : (
        /* ── Vista previa a ancho completo ─────────────────────────────── */
        <section className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden min-w-0">
          <div className="border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 flex-shrink-0 bg-slate-50/60">
            <a
              href={isPublished ? publishedUrl : undefined}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center gap-2 min-w-0 text-xs font-semibold ${
                isPublished ? 'text-blue-600 hover:text-blue-700 cursor-pointer' : 'text-slate-400 cursor-default'
              }`}
            >
              <GlobeAltIcon className="w-4 h-4 flex-shrink-0 text-blue-500" />
              <span className="truncate font-mono text-[11px]">{siteHost}</span>
              {isPublished && <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 flex-shrink-0" />}
            </a>
            <span className="text-[11px] text-slate-500 font-semibold">{templateLabel}</span>
          </div>

          <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-8">
            <article className="max-w-3xl mx-auto">
              {coverImage && (
                <img src={coverImage} alt={titulo} className="w-full h-60 object-cover rounded-2xl mb-7 border border-slate-200" />
              )}
              <p className="text-[11px] font-bold tracking-widest text-blue-600 uppercase mb-2">
                {catName} · {dateLabel}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 leading-tight">
                {titulo || <span className="text-slate-300">Título del artículo…</span>}
              </h1>
              {subtitulo && (
                <p className="text-base sm:text-lg text-slate-500 mb-6 leading-relaxed">{subtitulo}</p>
              )}
              <div
                className="text-sm sm:text-base text-slate-700 leading-relaxed mt-4 space-y-1"
                dangerouslySetInnerHTML={{
                  __html: mdToHtml(cuerpo) || '<p class="text-slate-400 italic">El contenido aparecerá aquí cuando empieces a escribir en el Editor…</p>'
                }}
              />
            </article>
          </div>

          <div className="border-t border-slate-200 px-5 py-2.5 bg-slate-50/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 flex-shrink-0">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <EyeIcon className="w-3.5 h-3.5 text-slate-400" />
                {postViews.toLocaleString('es')} Vistas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                Último deploy: {lastDeploy}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className={`w-1.5 h-1.5 rounded-full ${siteConfig?.google_ads_enabled ? 'bg-emerald-500' : 'bg-slate-300'}`} />
              {siteConfig?.google_ads_enabled ? 'Google Ads Activo' : 'Google Ads Inactivo'}
            </span>
          </div>
        </section>
      )}
    </div>
  )
}
