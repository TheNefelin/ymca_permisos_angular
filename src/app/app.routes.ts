import { Routes } from '@angular/router';
import { NotFoundPage } from '@shared/pages/not-found-page/not-found-page';
import { MainLayout } from '@layouts/main-layout/main-layout';
import { AuthLayout } from '@layouts/auth-layout/auth-layout';
import { authGuard } from '@core/guards/auth-guard';
import { roleGuard } from '@core/guards/role-guard';
import { ROUTES, USER_ROLE } from '@shared/constants/routes-constant';

export const routes: Routes = [
  {
    path: ROUTES.LOGIN,
    component: AuthLayout,
    children: [
      {
        path: "",
        loadChildren: () => import("@features/auth/auth.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.COLLABORATORS,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN, USER_ROLE.DIRECTOR, USER_ROLE.SECRETARY] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/collaborators/collaborators.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.PERMISSIONS,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN, USER_ROLE.DIRECTOR, USER_ROLE.SECRETARY] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/permissions/permissions.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.WORK_PLACES,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/work-places/work-places.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.AREAS,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/areas/areas.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.UNION_STATUSES,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/union-statuses/union-statuses.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.POSITIONS,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/positions/positions.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.CONFIGURATION,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/configuration/configuration.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.USER_ROLES,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/user-roles/user-roles.routes").then((m) => m.routes),
      },
    ],
  },
  {
    path: ROUTES.USERS,
    component: MainLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
    children: [
      {
        path: "",
        loadChildren: () => import("@features/users/users.routes").then((m) => m.routes),
      },
    ],
  },
  {
		path: "**",
		component: NotFoundPage,
	},
];
