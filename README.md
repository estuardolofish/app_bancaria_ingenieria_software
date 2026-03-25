# App bancaria monolito

Proyecto base con:

- `backend`: NestJS + Prisma + PostgreSQL
- `frontend`: React + Vite

## Funcionalidades iniciales

- Gestión de usuarios
- Cuenta principal por usuario
- Depósitos
- Débitos o retiros
- Transferencias
- API externa para registrar depósitos con `x-api-key`

## Próximos pasos

1. Ejecutar `npm install`
2. Crear la base `app_bancaria` en PostgreSQL
3. Ejecutar Prisma:
   - `npm run prisma:generate --workspace backend`
   - `npm run prisma:migrate --workspace backend -- --name init`
4. Levantar:
   - `npm run dev:backend`
   - `npm run dev:frontend`
