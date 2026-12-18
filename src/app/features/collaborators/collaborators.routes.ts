import { Routes } from "@angular/router";
import { CollaboratorFormPage } from "@features/collaborators/pages/collaborator-form-page/collaborator-form-page";
import { CollaboratorListPage } from "@features/collaborators/pages/collaborator-list-page/collaborator-list-page";

export const routes: Routes = [
  {
    path: '',
    component: CollaboratorListPage
  },
  {
    path: 'new',
    component: CollaboratorFormPage
  },
  {
    path: ':id/edit',
    component: CollaboratorFormPage
  },
];
