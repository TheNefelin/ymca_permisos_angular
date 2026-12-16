# Desarrollo del proyecto

> Memoria local de `ymca_permisos_angular` (SSR). Lo transversal del workspace vive en el `DEVELOPMENT.md` de la raíz.

## Mapa del proyecto

| Área | Dónde mirar | Cuándo |
|---|---|---|
| Rutas | `src/app/app.routes.ts`, `features/*/*.routes.ts` | navegación y guards |
| Features | `src/app/features/<dominio>/` | pages, components, services y models |
| Servicios base | `src/app/core/services/` | API, sesión, errores, toasts y confirmación |
| Interceptores | `src/app/core/interceptors/` | manejo global de errores y sesión |
| Compartido | `src/app/shared/` | componentes, modelos, constantes y utilidades |
| Servidor SSR | `src/server.ts` + `src/server/` | proxy `/ssr-api`, entorno y hosts permitidos |
| Entorno | `src/environments/environment.ts` | `apiUrl` relativo (`/ssr-api`) |

## Comandos

- Build: `pnpm build`
- Tests: `pnpm exec ng test --watch=false`
- Servidor SSR: `pnpm serve:ssr:ymca_permisos_angular`

## Entorno

- `API_URL`: base de la API con su prefijo (`https://host/api`).
- `NG_ALLOWED_HOSTS`: hosts permitidos, separados por coma (obligatorio).

## Decisiones

| Fecha | Estado | Decisión |
|---|---|---|
| 2026-12-16 | Aceptado | SSR con BFF `/ssr-api`; la URL de la API vive en runtime, no en el bundle |
| 2026-12-16 | Aceptado | `RenderMode.Client` para el panel autenticado |
| 2026-12-16 | Aceptado | La CSR anterior queda como `ymca_permisos_angular_legacy` |

## Pendientes

- Importación de colaboradores desde Excel.
- Filtro del listado de colaboradores por área (requiere `area_id` en la API).
- Auditoría en el front, dashboard y deploy.
- Instalar agent-baseline en este proyecto.

## Estado

- [ ] ...
- **Siguiente paso:** ...
