/**
 * api/config.js
 * Instancias de Axios para las 3 APIs del CMS.
 * En producción (Vercel), lee VITE_CMS_API_URL, VITE_BUILD_API_URL y VITE_METRICS_API_URL.
 */
import axios from 'axios'

const cleanUrl = (val, fallback) => (val || fallback).replace(/\/+$/, '')

// URLs base de cada microservicio
export const CMS_URL     = cleanUrl(import.meta.env.VITE_CMS_API_URL,     'http://localhost:8001')
export const BUILD_URL   = cleanUrl(import.meta.env.VITE_BUILD_API_URL,   'http://localhost:8002')
export const METRICS_URL = cleanUrl(import.meta.env.VITE_METRICS_API_URL, 'http://localhost:8003')

// Cliente para el CMS (autenticación, posts, autores, categorías, config)
export const cmsApi = axios.create({ baseURL: CMS_URL })

// Cliente para el servicio de build (historial, despliegue)
export const buildApi = axios.create({ baseURL: BUILD_URL })

// Cliente para métricas (vistas, reportes)
export const metricsApi = axios.create({ baseURL: METRICS_URL })

// Interceptor: añade el token JWT a todas las peticiones autenticadas
const addAuth = (instance) => {
  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('cms_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  // Si el token expiró (401), redirigir al login
  instance.interceptors.response.use(
    (res) => res,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('cms_token')
        localStorage.removeItem('cms_user')
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }
  )
}

addAuth(cmsApi)
addAuth(metricsApi)
