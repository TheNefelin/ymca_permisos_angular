import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Collaborator } from '@features/collaborators/models/collaborator-models';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { Permission, PermissionSummary } from '@features/permissions/models/permission-models';
import { PermissionService } from '@features/permissions/services/permission-service';
import { PaginationState } from '@shared/base/pagination-state';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { PaginationComponent } from '@shared/components/pagination-component/pagination-component';
import { SelectSearchComponent } from '@shared/components/select-search-component/select-search-component';
import { SelectItemModel } from '@shared/models/select-item-model';

@Component({
  imports: [LoadingComponent, MessageErrorComponent, PaginationComponent, SelectSearchComponent],
  selector: 'app-permission-list-page',
  templateUrl: './permission-list-page.html',
})
export class PermissionListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly collaboratorService = inject(CollaboratorService);
  private readonly permissionService = inject(PermissionService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();
  protected readonly selectedCollaborator = signal<Collaborator | null>(null);
  protected readonly selectedYear = signal<number>(new Date().getFullYear());

  private readonly currentYear = new Date().getFullYear();
  protected readonly years = Array.from({ length: 6 }, (_, i) => this.currentYear - i);

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected readonly collaboratorCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.collaboratorService.getAll(1, 100),
  });

  protected readonly permissionListRX = rxResource({
    params: () => {
      const collaborator = this.selectedCollaborator();
      return collaborator
        ? {
            collaboratorId: collaborator.id_collaborator,
            year: this.selectedYear(),
            page: this.pagination.currentPage(),
            limit: this.pagination.limit(),
          }
        : undefined;
    },
    stream: ({ params }) =>
      this.permissionService.getPermissions(params.collaboratorId, params.year, params.page, params.limit),
  });

  protected readonly summaryRX = rxResource({
    params: () => {
      const collaborator = this.selectedCollaborator();
      return collaborator
        ? { collaboratorId: collaborator.id_collaborator, year: this.selectedYear() }
        : undefined;
    },
    stream: ({ params }) => this.permissionService.getSummary(params.collaboratorId, params.year),
  });

  protected readonly collaboratorItems = computed<SelectItemModel[]>(() =>
    (this.collaboratorCatalogRX.value()?.items ?? []).map((collaborator) => ({
      id: collaborator.id_collaborator,
      label: `${collaborator.rut} · ${collaborator.first_name} ${collaborator.last_name}`,
    })),
  );

  protected readonly permissions = {
    dataList: computed<Permission[]>(() => this.permissionListRX.value()?.items ?? []),
    total: computed<number>(() => this.permissionListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>
      Math.max(1, Math.ceil((this.permissionListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.permissionListRX.isLoading()),
    errorMessage: computed<string | null>(() =>
      this.permissionListRX.error() ? 'No se pudieron cargar los permisos.' : null),
  };

  protected readonly summary = computed<PermissionSummary | null>(() => this.summaryRX.value() ?? null);

  //-- HANDLERS --------------------------------------------------------------
  protected onCollaboratorSelect(item: SelectItemModel | null): void {
    const collaborator = item
      ? this.collaboratorCatalogRX.value()?.items.find((c) => c.id_collaborator === item.id) ?? null
      : null;
    this.selectedCollaborator.set(collaborator);
    this.pagination.currentPage.set(1);
  }

  protected onYearChange(event: Event): void {
    this.selectedYear.set(Number((event.target as HTMLSelectElement).value));
    this.pagination.currentPage.set(1);
  }

  protected statusClass(name: string): string {
    switch (name) {
      case 'Concedido': return 'badge-success';
      case 'Solicitado': return 'badge-warning';
      case 'Cancelado': return 'badge-neutral';
      default: return 'badge-info';
    }
  }
}
