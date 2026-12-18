import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ToastService } from '@core/services/toast-service';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { PermissionFormComponent } from '@features/permissions/components/permission-form-component/permission-form-component';
import { PermissionCatalogs, PermissionRequest } from '@features/permissions/models/permission-models';
import { PermissionService } from '@features/permissions/services/permission-service';
import { ROUTES } from '@shared/constants/routes-constant';
import { SelectItemModel } from '@shared/models/select-item-model';

@Component({
  imports: [PermissionFormComponent],
  selector: 'app-permission-form-page',
  templateUrl: './permission-form-page.html',
})
export class PermissionFormPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly permissionService = inject(PermissionService);
  private readonly collaboratorService = inject(CollaboratorService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  //-- STATES ---------------------------------------------------------------
  protected readonly isSaving = signal<boolean>(false);
  protected readonly mutationError = signal<string | null>(null);

  // FETCH-SERVICES-STATES --------------------------------------------------
  private readonly collaboratorCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.collaboratorService.getAll(1, 100),
  });

  private readonly catalogsRX = rxResource({
    params: () => 1,
    stream: () => this.permissionService.getCatalogs(),
  });

  protected readonly collaboratorItems = computed<SelectItemModel[]>(() =>
    (this.collaboratorCatalogRX.value()?.items ?? []).map((collaborator) => ({
      id: collaborator.id_collaborator,
      label: `${collaborator.rut} · ${collaborator.first_name} ${collaborator.last_name}`,
    })),
  );

  protected readonly catalogs = computed<PermissionCatalogs | null>(
    () => this.catalogsRX.value() ?? null,
  );

  //-- HANDLERS --------------------------------------------------------------
  protected onSubmit(data: PermissionRequest): void {
    this.isSaving.set(true);
    this.mutationError.set(null);

    this.permissionService.createPermission(data)
      .pipe(finalize(() => this.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.toastService.show('Permiso registrado correctamente');
          this.router.navigate(['/', ROUTES.PERMISSIONS]);
        },
        error: (error) => this.mutationError.set(this.describe(error)),
      });
  }

  protected onClose(): void {
    this.router.navigate(['/', ROUTES.PERMISSIONS]);
  }

  //-- METHODS --------------------------------------------------------------
  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }
}
