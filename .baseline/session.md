# Sesión

> Checkpoint local (fuera de Git): el punto de continuación de la tarea en curso, no un diario.
> Mantenlo corto (≤ ~40 líneas) y reemplaza su contenido en vez de acumular. Sin transcripciones ni secretos.

## Tarea activa

Ninguna abierta: la migración a SSR está cerrada y commiteada. Sigue el deploy en Vercel.

## Último avance comprobado

- App Angular SSR con BFF `/ssr-api`: proxy same-origin hacia FastAPI con reenvío de cookies.
- `server/`: env, config lazy, headers hop-by-hop y proxy; `API_URL` y `NG_ALLOWED_HOSTS` en runtime.
- `RenderMode.Client` para el panel autenticado.
- Features `areas` y `work-places` separadas, con CRUD completo y tablas unificadas.
- agent-baseline 0.8.3; favicon e imágenes restaurados.
- Build OK y 111/111 tests.

## Archivos tocados

- `src/server.ts`, `src/server/**`, `src/environments/environment.ts`
- `src/app/**`, `api/index.js`, `vercel.json`, `DEVELOPMENT.md`

## Verificación (solo el resultado final)

- `pnpm build` → OK.
- `pnpm exec ng test --watch=false` → 111 passed.

## Bloqueos

- Ninguno.

## Siguiente paso

1. Deploy SSR en Vercel con `API_URL` (con `/api`) y `NG_ALLOWED_HOSTS`.
2. Borrar `ymca_permisos_angular_legacy` cuando el deploy esté estable.
3. Importación de colaboradores desde Excel y filtro por área.
