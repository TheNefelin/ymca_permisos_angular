import { Routes } from '@angular/router';
import { UserListPage } from '@features/users/pages/user-list-page/user-list-page';

export const routes: Routes = [
  {
    path: '',
    component: UserListPage,
  },
];
