/**
 * pages/PostsList.jsx
 * Lista paginada de posts con filtros por estado, categoría y autor.
 * También sirve como punto de entrada al editor.
 */
import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { cmsApi } from '../api/config'
import { useAuth } from '../context/AuthContext'
import {
  PlusIcon, MagnifyingGlassIcon, FunnelIcon, TrashIcon, PencilSquareIcon
} from '@heroicons/react/24/outline'

const ESTADOS = ['', 'BORRADOR', 'PUBLICADO', 'ARCHIVADO']

function Badge({ estado }) {
  const cls = {
    BORRADOR:  'badge-borrador',
    PUBLICADO: 'badge-publicado',
    ARCHIVADO: 'badge-archivado',
  }[estado] || 'badge-borrador'
  return <span className={cls}>{estado}</span>
}

export default function PostsList() {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()

  const [posts,      setPosts]      = useState([])
  const [total,      setTotal]      = useState(0)
  const [page,       setPage]       = useState(1)
  const [estado,     setEstado]     = useState('')
  const [loading,    setLoading]    = useState(true)
  const [deleting,   setDeleting]   = useState(null)
  const [authors,    setAuthors]    = useState([])
  const [categories, setCategories] = useState([])
  const [autorId,    setAutorId]    = useState('')
  const [catId,      setCatId]      = useState('')

  const LIMIT = 10

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: LIMIT })
      if (estado)   params.set('estado',       estado)
      if (autorId)  params.set('autor_id',     autorId)
      if (catId)    params.set('categoria_id', catId)
      const res = await cmsApi.get(`/api/v1/admin/posts?${params}`)
      setPosts(res.data.items  || [])
      setTotal(res.data.total_items || 0)
    } catch (_) {}
    setLoading(false)
  }, [page, estado, autorId, catId])

  useEffect(() => { fetchPosts() }, [fetchPosts])

  // Cargar autores y categorías para los filtros
  useEffect(() => {
    cmsApi.get('/api/v1/admin/authors?limit=100').then(r => setAuthors(r.data.items || [])).catch(() => {})
    cmsApi.get('/api/v1/admin/categories?limit=100').then(r => setCategories(r.data.items || [])).catch(() => {})
  }, [])

  const handleDelete = async (post) => {
    if (!window.confirm(`¿Eliminar "${post.titulo}"? Esta acción no se puede deshacer.`)) return
    setDeleting(post.post_id)
    try {
      await cmsApi.delete(`/api/v1/admin/posts/${post.post_id}`)
      fetchPosts()
    } catch (err) {
      alert(err.response?.data?.error?.message || 'No se pudo eliminar el post')
    } finally {
      setDeleting(null)
    }
  }

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-5 animate-fadein">
      {/* Cabecera */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Posts</h1>
          <p className="text-sm text-muted mt-0.5">{total} posts en total</p>
        </div>
        <button onClick={() => navigate('/posts/new')} className="btn-primary flex items-center gap-2">
          <PlusIcon className="w-4 h-4" />
          Nuevo post
        </button>
      </div>

      {/* Filtros */}
      <div className="card py-3 px-4">
        <div className="flex flex-wrap items-center gap-3">
          <FunnelIcon className="w-4 h-4 text-muted flex-shrink-0" />

          {/* Estado */}
          <select
            value={estado}
            onChange={(e) => { setEstado(e.target.value); setPage(1) }}
            className="input-field w-auto text-xs py-1.5"
          >
            <option value="">Todos los estados</option>
            {ESTADOS.filter(Boolean).map(e => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>

          {/* Autor */}
          <select
            value={autorId}
            onChange={(e) => { setAutorId(e.target.value); setPage(1) }}
            className="input-field w-auto text-xs py-1.5"
          >
            <option value="">Todos los autores</option>
            {authors.map(a => <option key={a.autor_id} value={a.autor_id}>{a.nombre}</option>)}
          </select>

          {/* Categoría */}
          <select
            value={catId}
            onChange={(e) => { setCatId(e.target.value); setPage(1) }}
            className="input-field w-auto text-xs py-1.5"
          >
            <option value="">Todas las categorías</option>
            {categories.map(c => <option key={c.categoria_id} value={c.categoria_id}>{c.nombre}</option>)}
          </select>

          {(estado || autorId || catId) && (
            <button
              onClick={() => { setEstado(''); setAutorId(''); setCatId(''); setPage(1) }}
              className="text-xs text-muted hover:text-foreground underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Tabla */}
      <div className="card p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-sm text-muted">Cargando posts…</div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 gap-2 text-center">
            <MagnifyingGlassIcon className="w-8 h-8 text-slate-300" />
            <p className="text-sm font-medium text-foreground">No hay posts que coincidan</p>
            <p className="text-xs text-muted">
              {(estado || autorId || catId)
                ? 'Prueba limpiando los filtros activos o crea un nuevo artículo.'
                : 'Empieza escribiendo tu primer artículo para publicarlo en tu sitio estático.'}
            </p>
            <button onClick={() => navigate('/posts/new')} className="btn-primary text-xs py-1.5 mt-2 flex items-center gap-1.5">
              <PlusIcon className="w-3.5 h-3.5" />
              Crear primer post
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary text-left">
                <th className="px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Título</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide hidden xl:table-cell">Slug</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide">Estado</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide hidden lg:table-cell">Categoría</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted uppercase tracking-wide hidden xl:table-cell">Autor</th>
                <th className="px-4 py-3 w-20 text-right text-xs font-semibold text-muted uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((post) => (
                <tr
                  key={post.post_id}
                  className="hover:bg-secondary/50 transition-colors duration-100"
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    <span className="truncate block max-w-[240px]">{post.titulo}</span>
                  </td>
                  <td className="px-4 py-3 text-muted font-mono text-xs hidden xl:table-cell">
                    <span className="truncate block max-w-[160px]">{post.slug}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge estado={post.estado} />
                  </td>
                  <td className="px-4 py-3 text-muted hidden lg:table-cell whitespace-nowrap">{post.categoria_nombre || '—'}</td>
                  <td className="px-4 py-3 text-muted hidden xl:table-cell whitespace-nowrap">{post.autor_nombre || '—'}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        onClick={() => navigate(`/posts/${post.post_id}`)}
                        className="p-1.5 rounded-lg hover:bg-accent/10 text-muted hover:text-accent transition-colors"
                        title="Editar"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      {isAdmin && post.estado === 'BORRADOR' && !post.publicado_en && (
                        <button
                          onClick={() => handleDelete(post)}
                          disabled={deleting === post.post_id}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-muted hover:text-red-500 transition-colors"
                          title="Eliminar"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">
            Página {page} de {totalPages} · {total} posts
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary py-1.5 text-xs disabled:opacity-40"
            >
              ← Anterior
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary py-1.5 text-xs disabled:opacity-40"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
