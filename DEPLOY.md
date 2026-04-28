# Deploy en Render y Vercel

Este repositorio está preparado para desplegar:

- `backend` en Render
- `frontend` en Vercel

## 1. Backend en Render

El backend usa `render.yaml` con:

- `rootDir: backend`
- `buildCommand: npm install && npm run build`
- `preDeployCommand: npm run prisma:migrate:deploy`
- `startCommand: npm run start:prod`
- `healthCheckPath: /health`

### Variables requeridas en Render

- `DATABASE_URL`
- `FRONTEND_URL`

### Valor recomendado para `FRONTEND_URL`

Cuando tengas el frontend en Vercel, usa su dominio público. Si quieres permitir varios dominios, sepáralos por coma:

```env
FRONTEND_URL=https://tu-app.vercel.app,https://tu-preview.vercel.app
```

## 2. Frontend en Vercel

Importa el mismo repositorio como un proyecto distinto en Vercel y selecciona:

- `Root Directory`: `frontend`

El archivo `frontend/vercel.json` ya deja configurado:

- `framework: vite`
- `buildCommand: npm run build`
- `outputDirectory: dist`

### Variables requeridas en Vercel

- `VITE_API_URL`
- `VITE_APP_NAME`
- `VITE_PARTNER_API_KEY`

### Valor recomendado para `VITE_API_URL`

Debe apuntar al backend publicado en Render:

```env
VITE_API_URL=https://app-bancaria-api.onrender.com
```

## 3. Orden recomendado de despliegue

1. Publica el backend en Render
2. Copia la URL pública de Render
3. Configura `VITE_API_URL` en Vercel con esa URL
4. Publica el frontend en Vercel
5. Regresa a Render y coloca el dominio de Vercel en `FRONTEND_URL`

## 4. Notas

- El backend ahora escucha en `0.0.0.0`, que es lo esperado por Render.
- El backend acepta múltiples orígenes en `FRONTEND_URL` separados por coma.
- Prisma ejecuta `generate` durante `postinstall` y `migrate deploy` antes de arrancar en Render.
