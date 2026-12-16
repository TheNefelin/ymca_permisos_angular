# YMCA Permisos App

SPA en Angular 22 para la gestión de permisos de YMCA. Consume la API de `ymca_permisos_python` (FastAPI + PostgreSQL).

## Stack

- Angular 22 (standalone, signals, zoneless)
- Tailwind CSS 4 + DaisyUI 5
- pnpm 12
- Vitest para tests unitarios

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

Abre `http://localhost:4200/`. La URL de la API se configura en `src/environments/environment.ts` (`apiUrl`).

## Build

```sh
pnpm build
```

Los artefactos quedan en `dist/`.

## Tests

```sh
pnpm ng test --watch=false   # una corrida
pnpm test                   # modo watch
```

## Estructura

```text
src/app/
  core/       servicios, guards e interceptor de la API
  shared/     componentes y modelos reutilizables
  features/   auth, user-roles, collaborators
  layouts/    auth-layout y main-layout con sus navbars/sidebar
```

## Sesión

El login con Google deja la sesión en una cookie HttpOnly; el cliente nunca maneja tokens. Los métodos mutantes envían el header CSRF de doble envío (`X-CSRF-Token`).
