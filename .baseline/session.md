# Sesión

> Checkpoint local (fuera de Git): el punto de continuación de la tarea en curso, no un diario.
> Mantenlo corto (≤ ~40 líneas) y reemplaza su contenido en vez de acumular. Sin transcripciones ni secretos.

## Tarea activa

Ninguna abierta: deploy SSR en Vercel funcionando. Próxima: definir el módulo de Permisos.

## Último avance comprobado

- SSR con BFF `/ssr-api` desplegado en Vercel; `NG_ALLOWED_HOSTS` incluye el dominio de producción.
- Login público con `RenderMode.Server`; panel autenticado con `Client`.
- CRUD de áreas, lugares de trabajo, colaboradores, usuarios, roles y sindicatos.
- `select-search`, `input-search` (debounce 300 ms) e `input-limit` compartidos; `pagination-filter` eliminado.
- Filtros de colaboradores por área y lugar de trabajo.
- agent-baseline 0.8.3; build OK y 120/120 tests.

## Archivos tocados

- `src/app/shared/**`, `src/app/features/**`, `src/app/layouts/**`, `DEVELOPMENT.md`

## Verificación (solo el resultado final)

- `pnpm build` → OK.
- `pnpm exec ng test --watch=false` → 120 passed.

## Bloqueos

- Ninguno.

## Siguiente paso

1. Definir las reglas del módulo de Permisos (aprobador, transiciones, devolución de días, feriados).
2. Scope de colaboradores por rol (Director/Secretario) y ocultar acciones de escritura.
3. Importación de colaboradores desde Excel.
