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
| 2026-12-16 | Aceptado | Login público (`/`) con `RenderMode.Server`; el resto queda en `Client` |
| 2026-12-17 | Aceptado | `input-search` (debounce 300 ms) e `input-limit` reemplazan a `pagination-filter`; el filtro se arma en cada página |
| 2026-12-17 | Aceptado | `select-search-component` compartido con búsqueda local; la búsqueda remota queda pendiente |
| 2026-12-17 | Aceptado | Los modelos del front espejan `created_at`/`updated_at` de cada entidad (como Roles) |
| 2026-12-17 | Aceptado | Permisos: un select-search de colaborador (nombre + RUT) y un select de año; la tabla es de solo lectura |
| 2026-12-18 | Aceptado | Documento de permiso en `/permissions/:id` (hoja Carta, sello de agua) y Exportar PDF por el diálogo de impresión |
| 2026-12-18 | Aceptado | Cargos como feature propia (CRUD) y select en el formulario de colaborador |
| 2026-12-18 | Aceptado | Sección Configuración (Admin) para importar colaboradores por CSV y descargar plantilla |
| 2026-12-18 | Propuesto | El formulario de colaborador pasa de modal a página |
| 2026-12-16 | Aceptado | La CSR anterior queda como `ymca_permisos_angular_legacy` |

## Pendientes

- Importación de colaboradores desde Excel.
- Búsqueda remota en selects para catálogos de más de 100 elementos.
- Scope de colaboradores por rol (Director/Secretario) y ocultar acciones de escritura.
- Módulo de Permisos y Mis permisos.
- Auditoría en el front y dashboard.
- Favicon en la pestaña (se sirve 200; causa sin confirmar).

## Estado

- [x] SSR con BFF `/ssr-api`, features `areas` y `work-places` separadas y CRUD completo.
- [x] agent-baseline 0.8.3; build OK y 120/120 tests.
- [x] Deploy del SSR en Vercel (`API_URL` y `NG_ALLOWED_HOSTS`); `NG_ALLOWED_HOSTS` incluye el dominio de producción.
- [x] `app.routes.server.ts`: login público con `RenderMode.Server`, panel con `Client`.
- [x] CRUD de sindicatos y filtros de colaboradores por área/lugar con `select-search`.
- [x] Permisos: alta, detalle imprimible, conceder/cancelar y selector por colaborador/año.
- [x] Configuración: importación de colaboradores por CSV con plantilla y reporte.
- **Siguiente paso:** Cerrar los accesos por rol en la API (hallazgos de auditoría).
