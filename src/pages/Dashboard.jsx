/**
 * pages/Dashboard.jsx
 * Panel de métricas responsive con gráfica integral que compara los posts
 * (Vistas + % de Participación) y tráfico diario en un solo lugar.
 */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { metricsApi, cmsApi } from '../api/config'
import {
  AreaChart, Area, ComposedChart, Bar, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  ArrowPathIcon, PlusIcon, CheckCircleIcon
} from '@heroicons/react/24/outline'

function KPICard({ label, value, badge, badgePositive = true }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-muted font-semibold">{label}</p>
        {badge && (
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
            badgePositive
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-secondary text-muted'
          }`}>
            {badge}
          </span>
        )}
      </div>
      <p className="text-2xl font-extrabold text-foreground tracking-tight">{value}</p>
    </div>
  )
}

function PostCompareTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0]?.payload
  if (!row) return null
  return (
    <div className="bg-surface border border-border rounded-xl shadow-md px-3.5 py-2.5 text-xs space-y-1 max-w-[240px]">
      <p className="font-bold text-foreground truncate">{row.fullTitle}</p>
      <p className="font-mono text-[11px] text-muted truncate">/{row.slug}</p>
      <div className="pt-1 border-t border-slate-100 flex items-center justify-between gap-4">
        <span className="text-blue-600 font-bold">{row.visitas} vistas</span>
        <span className="text-emerald-600 font-bold">{row.share}% del tráfico</span>
      </div>
    </div>
  )
}

function DailyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface border border-border rounded-xl shadow-md px-3 py-2 text-xs space-y-0.5">
      <p className="text-muted font-semibold">{label}</p>
      <p className="font-bold text-blue-600">{payload[0]?.value ?? 0} vistas</p>
      {payload[1] && (
        <p className="font-bold text-emerald-600">{payload[1]?.value ?? 0} visitantes únicos</p>
      )}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [summary,    setSummary]    = useState(null)
  const [daily,      setDaily]      = useState([])
  const [popular,    setPopular]    = useState([])
  const [sources,    setSources]    = useState([])
  const [siteConfig, setSiteConfig] = useState(null)
  const [chartTab,   setChartTab]   = useState('posts') // 'posts' | 'daily'
  const [loading,    setLoading]    = useState(true)

  const fetchAll = async () => {
    setLoading(true)
    const [sumRes, dailyRes, popRes, srcRes, cfgRes] = await Promise.allSettled([
      metricsApi.get('/api/v1/metrics/summary'),
      metricsApi.get('/api/v1/metrics/daily?days=30'),
      metricsApi.get('/api/v1/metrics/popular?limit=8'),
      metricsApi.get('/api/v1/metrics/traffic-sources'),
      cmsApi.get('/api/v1/admin/site/config'),
    ])
    if (sumRes.status === 'fulfilled')   setSummary(sumRes.value.data)
    if (dailyRes.status === 'fulfilled') setDaily(dailyRes.value.data?.items || [])
    if (popRes.status === 'fulfilled')   setPopular(popRes.value.data?.items || [])
    if (srcRes.status === 'fulfilled')   setSources(srcRes.value.data?.items || [])
    if (cfgRes.status === 'fulfilled')   setSiteConfig(cfgRes.value.data)
    setLoading(false)
  }

  useEffect(() => { fetchAll() }, [])

  const fmtTime = (sec) => {
    if (!sec) return '0m 0s'
    const s = Math.round(sec)
    return `${Math.floor(s / 60)}m ${s % 60}s`
  }

  const totalViews = summary?.total_visitas || popular.reduce((acc, p) => acc + (p.visitas || 0), 0) || 0
  const postChartData = popular.map((p) => {
    const shortName = p.titulo.length > 18 ? `${p.titulo.slice(0, 16)}…` : p.titulo
    const share = totalViews > 0 ? Number((((p.visitas || 0) / totalViews) * 100).toFixed(1)) : 0
    return {
      name: shortName,
      fullTitle: p.titulo,
      slug: p.slug,
      visitas: p.visitas || 0,
      share,
    }
  })

  const providerLabel =
    siteConfig?.hosting_provider === 'vercel'
      ? 'Vercel'
      : siteConfig?.hosting_provider === 'github_markdown'
        ? 'Next.js (GitHub → Vercel)'
        : 'GitHub Pages'

  return (
    <div className="space-y-4 animate-fadein pb-4">
      {/* Topbar flotante */}
      <header className="bg-surface border border-border rounded-2xl shadow-sm px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs min-w-0">
          <span className="font-bold text-foreground">Dashboard & Metrics</span>
          <span className="text-muted">·</span>
          <span className="text-muted font-medium truncate">
            {siteConfig?.site_name || 'Mi Blog'} ({providerLabel})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAll} disabled={loading} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <ArrowPathIcon className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button onClick={() => navigate('/posts/new')} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5">
            <PlusIcon className="w-3.5 h-3.5" />
            Nuevo Post
          </button>
        </div>
      </header>

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <KPICard
          label="Total Views"
          value={loading ? '…' : (summary?.total_visitas?.toLocaleString('es') ?? '0')}
          badge={`${summary?.visitas_hoy ?? 0} hoy`}
        />
        <KPICard
          label="Unique Visitors"
          value={loading ? '…' : (summary?.unique_visitors_total?.toLocaleString('es') ?? '0')}
          badge={`${summary?.unique_visitors_hoy ?? 0} hoy`}
        />
        <KPICard
          label="Avg. Read Time"
          value={loading ? '…' : fmtTime(summary?.avg_read_time_seconds)}
          badge={`${summary?.posts_publicados ?? 0} posts`}
          badgePositive={false}
        />
        <KPICard
          label="Estimated Ad Revenue"
          value={loading ? '…' : `$${(summary?.ad_revenue ?? 0).toFixed(2)}`}
          badge={summary?.ads_enabled ? 'Connected' : 'Inactive'}
          badgePositive={Boolean(summary?.ads_enabled)}
        />
      </div>

      {/* Gráfica unificada: Comparativa de Posts vs Tráfico Diario */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-sm font-bold text-foreground">
              {chartTab === 'posts'
                ? 'Rendimiento Comparativo por Post (Vistas + % de Tráfico)'
                : 'Tráfico Diario (Vistas vs. Visitantes Únicos)'}
            </h2>
            <p className="text-xs text-muted">
              {chartTab === 'posts'
                ? 'Compara todos tus artículos en una sola gráfica para ver cuáles generan más tráfico'
                : 'Evolución diaria de visitas y visitantes únicos en los últimos 30 días'}
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setChartTab('posts')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                chartTab === 'posts'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Comparar Posts
            </button>
            <button
              type="button"
              onClick={() => setChartTab('daily')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                chartTab === 'daily'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Tráfico Diario
            </button>
          </div>
        </div>

        {chartTab === 'posts' ? (
          postChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={postChartData} margin={{ top: 10, right: 12, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} axisLine={false} />
                <YAxis yAxisId="right" orientation="right" unit="%" tick={{ fontSize: 11, fill: '#10B981' }} tickLine={false} axisLine={false} />
                <Tooltip content={<PostCompareTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
                <Bar yAxisId="left" dataKey="visitas" name="Vistas" fill="#2563EB" radius={[8, 8, 0, 0]} maxBarSize={44} />
                <Line yAxisId="right" type="monotone" dataKey="share" name="% del Tráfico" stroke="#10B981" strokeWidth={2.5} dot={{ r: 4, fill: '#10B981' }} />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-56 flex flex-col items-center justify-center text-center px-4 gap-2">
              <p className="text-sm font-semibold text-foreground">
                {loading ? 'Cargando comparativa…' : 'Aún no hay visitas en tus posts'}
              </p>
              {!loading && (
                <p className="text-xs text-muted max-w-md">
                  Publica un post y ábrelo en tu sitio estático para comparar aquí las vistas y participación de cada artículo.
                </p>
              )}
            </div>
          )
        ) : daily.length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={daily} margin={{ top: 10, right: 12, left: -12, bottom: 5 }}>
              <defs>
                <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradUnique" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10B981" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip content={<DailyTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, fontWeight: 600 }} />
              <Area type="monotone" dataKey="views" name="Vistas" stroke="#2563EB" strokeWidth={2} fill="url(#gradViews)" />
              <Area type="monotone" dataKey="unique_visitors" name="Visitantes Únicos" stroke="#10B981" strokeWidth={2} fill="url(#gradUnique)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-56 flex flex-col items-center justify-center text-center px-4 gap-2">
            <p className="text-sm font-semibold text-foreground">
              {loading ? 'Cargando gráfica…' : 'Aún no hay visitas registradas'}
            </p>
          </div>
        )}
      </div>

      {/* Fila inferior: Top Performing Posts + Traffic Sources & Connected APIs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-foreground">Top Performing Posts</h2>
            <button onClick={() => navigate('/posts')} className="text-xs font-semibold text-accent hover:underline">
              Ver todos
            </button>
          </div>
          {popular.length > 0 ? (
            <div className="divide-y divide-border">
              {popular.slice(0, 5).map((p) => (
                <div
                  key={p.post_id}
                  onClick={() => navigate(`/posts/${p.post_id}`)}
                  className="py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-secondary/50 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-foreground truncate">{p.titulo}</p>
                    <p className="text-[11px] font-mono text-muted truncate">/{p.slug}</p>
                  </div>
                  <span className="badge-publicado text-[10px]">{p.estado}</span>
                  <span className="text-xs font-bold text-foreground w-14 text-right">
                    {p.visitas?.toLocaleString('es')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 space-y-2">
              <p className="text-xs text-muted">
                {loading ? 'Cargando…' : 'Todavía no hay posts con visitas registradas.'}
              </p>
              {!loading && (
                <button onClick={() => navigate('/posts/new')} className="text-xs font-semibold text-accent hover:underline">
                  + Crear y publicar un post
                </button>
              )}
            </div>
          )}
        </div>

        <div className="card p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-foreground">Traffic Sources & Connected APIs</h2>
              <button onClick={() => navigate('/integrations')} className="text-xs font-semibold text-accent hover:underline">
                Configurar
              </button>
            </div>

            {sources.length > 0 ? (
              <div className="space-y-3">
                {sources.map((s) => (
                  <div key={s.source}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-foreground font-semibold truncate">{s.source || 'Directo'}</span>
                      <span className="text-muted font-medium">{s.percent?.toFixed(1)}% · {s.visits}</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-accent h-2 rounded-full transition-all duration-500"
                        style={{ width: `${s.percent ?? 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted py-4">Sin fuentes de tráfico registradas todavía.</p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-secondary/50 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground min-w-0">
              <CheckCircleIcon className={`w-4 h-4 flex-shrink-0 ${siteConfig?.ga_enabled ? 'text-emerald-600' : 'text-muted'}`} />
              <span className="truncate">
                Google Analytics {siteConfig?.ga_enabled ? `(${siteConfig.ga_measurement_id || 'GA4'})` : ''} & Ads
              </span>
            </div>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex-shrink-0 ${
              siteConfig?.ga_enabled || siteConfig?.google_ads_enabled
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-muted'
            }`}>
              {siteConfig?.ga_enabled || siteConfig?.google_ads_enabled ? 'Connected' : 'Not configured'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
