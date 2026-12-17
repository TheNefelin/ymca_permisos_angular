# YMCA Permisos App

App SSR en Angular 22 (BFF `/ssr-api`) para la gestión de permisos de YMCA. Consume la API de `ymca_permisos_python` (FastAPI + PostgreSQL).

## Stack

- Angular 22 (standalone, signals, zoneless)
- Tailwind CSS 4 + DaisyUI 5
- pnpm 12
- Vitest para tests unitarios
- SSR con `@angular/ssr` (Express + proxy same-origin)

## Requisitos

- Node.js compatible con Angular 22
- pnpm 12 (`corepack enable` si hace falta)
- La API de `ymca_permisos_python` corriendo en `http://localhost:8000`

## Instalación

```sh
pnpm install
```

## Desarrollo

```sh
pnpm start
```

Abre `http://localhost:4200/`. El cliente llama a `apiUrl` (relativo, `/ssr-api`) y el servidor SSR hace el proxy a la API.

## Build

```sh
pnpm build
```

Los artefactos quedan en `dist/`.

## Tests

```sh
pnpm exec ng test --watch=false   # una corrida
pnpm test                        # modo watch
```

## Estructura

```text
src/app/
  core/       servicios, guards e interceptores de la API
  shared/     componentes y modelos reutilizables
  features/   auth, collaborators, areas, work-places, users, user-roles, union-statuses
  layouts/    auth-layout y main-layout con sus navbars/sidebar
src/server/   proxy /ssr-api, entorno y hosts permitidos
```

## Entorno (SSR)

- `API_URL`: base de la API con su prefijo (`https://host/api`).
- `NG_ALLOWED_HOSTS`: hosts permitidos, separados por coma (obligatorio).

## Sesión

El login con Google deja la sesión en una cookie HttpOnly; el cliente nunca maneja tokens. Los métodos mutantes envían el header CSRF de doble envío (`X-CSRF-Token`).
