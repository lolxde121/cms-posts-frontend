# CMS Posts — Frontend (Panel de Administración)

Panel web en React + Vite + Tailwind CSS para administrar posts, plantillas, despliegues y métricas conectado a las 3 APIs FastAPI (`api_cms`, `api_build`, `api_metrics`).

## Despliegue en Vercel

1. Importa este repositorio en Vercel (Framework Preset: **Vite**).
2. Configura las variables de entorno en Vercel apuntando a tus APIs desplegadas:
   - `VITE_CMS_API_URL`
   - `VITE_BUILD_API_URL`
   - `VITE_METRICS_API_URL`
3. Haz clic en **Deploy**. `vercel.json` ya incluye las rutas SPA.

## Desarrollo local

```bash
npm install
npm run dev
```
