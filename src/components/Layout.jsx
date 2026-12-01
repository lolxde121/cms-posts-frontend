/**
 * components/Layout.jsx
 * Shell responsive con Sidebar colapsable (en escritorio) y drawer deslizable (en pantallas estrechas).
 */
import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { Bars3Icon } from '@heroicons/react/24/outline'

export default function Layout() {
  const [desktopOpen, setDesktopOpen] = useState(true)
  const [mobileOpen, setMobileOpen]   = useState(false)

  // Si la ventana pasa a móvil/media pantalla, cerrar drawer por defecto
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-secondary p-2 sm:p-3 gap-2 sm:gap-3 relative">
      {/* Backdrop en pantallas < lg cuando el menú móvil está abierto */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/25 backdrop-blur-[1px] z-30 lg:hidden"
        />
      )}

      {/* Menú lateral: fijo en lg+ cuando desktopOpen, drawer en < lg */}
      <div
        className={`
          fixed inset-y-2 left-2 z-40 transition-all duration-200 lg:static lg:inset-auto
          ${mobileOpen ? 'translate-x-0' : '-translate-x-[120%] lg:translate-x-0'}
          ${desktopOpen ? 'lg:w-64 lg:opacity-100' : 'lg:w-0 lg:overflow-hidden lg:opacity-0 lg:pointer-events-none'}
          flex-shrink-0 h-[calc(100vh-1rem)] lg:h-full
        `}
      >
        <Sidebar
          onClose={() => {
            if (window.innerWidth < 1024) setMobileOpen(false)
            else setDesktopOpen(false)
          }}
          onNavigate={() => setMobileOpen(false)}
        />
      </div>

      {/* Área de contenido principal */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Botón compacto para abrir el menú cuando está cerrado */}
        {(!desktopOpen || true) && (
          <div className={`mb-2 flex items-center gap-2 ${desktopOpen ? 'lg:hidden' : ''}`}>
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) setMobileOpen(true)
                else setDesktopOpen(true)
              }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-border shadow-sm text-xs font-semibold text-foreground hover:bg-slate-50 transition-colors"
            >
              <Bars3Icon className="w-4 h-4 text-accent" />
              Menú
            </button>
          </div>
        )}

        <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
