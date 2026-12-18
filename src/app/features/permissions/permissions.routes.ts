import { Routes } from '@angular/router';
import { roleGuard } from '@core/guards/role-guard';
import { PermissionFormPage } from '@features/permissions/pages/permission-form-page/permission-form-page';
import { PermissionDetailPage } from '@features/permissions/pages/permission-detail-page/permission-detail-page';
import { PermissionListPage } from '@features/permissions/pages/permission-list-page/permission-list-page';
import { USER_ROLE } from '@shared/constants/routes-constant';

export const routes: Routes = [
  {
    path: '',
    component: PermissionListPage
  },
  {
    path: 'new',
    component: PermissionFormPage,
    canActivate: [roleGuard],
    data: { roles: [USER_ROLE.ADMIN] },
  },
  {
    path: ':id',
    component: PermissionDetailPage,
  },
];
