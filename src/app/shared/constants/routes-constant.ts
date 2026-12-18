import { NavigateModel } from '@shared/models/navigate-model';

// Rutas de navegación del frontend: solo segmentos, sin slash inicial.
// Se usan igual en definiciones (`path`) y en navegación con array absoluto:
// router.navigate(['/', ROUTES.COLLABORATORS])
export const ROUTES = {
  // La raíz '/' es el login: navega con ['/'] o navigateByUrl('/'),
  // nunca con ['/', ROUTES.LOGIN] (el segmento '' resuelve al wildcard '**').
  LOGIN: '',
  COLLABORATORS: 'collaborators',
  WORK_PLACES: 'work-places',
  AREAS: 'areas',
  UNION_STATUSES: 'union-statuses',
  POSITIONS: 'positions',
  PERMISSIONS: 'permissions',
  MY_PERMISSIONS: 'my-permissions',
  USERS: 'users',
  USER_ROLES: 'user-roles',
  CONFIGURATION: 'configuration',
} as const;

// Bases de recursos de la API (relativas a environment.apiUrl)
export const API_ENDPOINTS = {
  CONFIG: 'config',
  AUTH: 'auth',
  PERMISSIONS: 'permissions',
  COLLABORATORS: 'collaborators',
  WORK_PLACES: 'work-places',
  AREAS: 'areas',
  UNION_STATUSES: 'union-statuses',
  POSITIONS: 'positions',
  USER_ROLES: 'user-roles',
  USERS: 'users',
} as const;

// Roles del sistema: deben coincidir con ymca_user_roles.name de la BD.
export const USER_ROLE = {
  ADMIN: 'Administrador/a',
  DIRECTOR: 'Director/a',
  SECRETARY: 'Secretario/a',
  COLLABORATOR: 'Colaborador/a',
} as const;

// Menú lateral por rol.
// - administrador: ve todas las features.
// - director / secretario: equivalente "usuario" (visualización filtrada por área o lugar de trabajo).
// - colaborador: solo sus propios datos y permisos.
const MENU_SEPARATOR: NavigateModel = { label: '', route: '', enabled: false, separator: true };

export const NAVIGATE_MENU_ITEM: Record<string, NavigateModel[]> = {
  [USER_ROLE.ADMIN]: [
    { label: 'Permisos', route: ROUTES.PERMISSIONS, enabled: true },
    { label: 'Colaboradores', route: ROUTES.COLLABORATORS, enabled: true },
    { label: 'Usuarios', route: ROUTES.USERS, enabled: true },
    MENU_SEPARATOR,
    { label: 'Sindicatos', route: ROUTES.UNION_STATUSES, enabled: true },
    { label: 'Cargos', route: ROUTES.POSITIONS, enabled: true },
    { label: 'Áreas', route: ROUTES.AREAS, enabled: true },
    { label: 'Lugares de trabajo', route: ROUTES.WORK_PLACES, enabled: true },
    { label: 'Roles', route: ROUTES.USER_ROLES, enabled: true },
    MENU_SEPARATOR,
    { label: 'Configuración', route: ROUTES.CONFIGURATION, enabled: true },
  ],
  [USER_ROLE.DIRECTOR]: [
    { label: 'Permisos', route: ROUTES.PERMISSIONS, enabled: true },
    { label: 'Colaboradores', route: ROUTES.COLLABORATORS, enabled: true },
  ],
  [USER_ROLE.SECRETARY]: [
    { label: 'Permisos', route: ROUTES.PERMISSIONS, enabled: true },
    { label: 'Colaboradores', route: ROUTES.COLLABORATORS, enabled: true },
  ],
  [USER_ROLE.COLLABORATOR]: [
    { label: 'Mis permisos', route: ROUTES.MY_PERMISSIONS, enabled: false },
  ],
};
