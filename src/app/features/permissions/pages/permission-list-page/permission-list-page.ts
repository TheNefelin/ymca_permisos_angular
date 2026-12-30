import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ConfirmService } from '@core/services/confirm-service';
import { SessionService } from '@core/services/session-service';
import { ToastService } from '@core/services/toast-service';
import { Collaborator } from '@features/collaborators/models/collaborator-models';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { Permission, PermissionSummary } from '@features/permissions/models/permission-models';
import { PermissionService } from '@features/permissions/services/permission-service';
import { PaginationState } from '@shared/base/pagination-state';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { PaginationComponent } from '@shared/components/pagination-component/pagination-component';
import { RadioBooleanComponent } from '@shared/components/radio-boolean-component/radio-boolean-component';
import { SelectSearchComponent } from '@shared/components/select-search-component/select-search-component';
import { ROUTES, USER_ROLE } from '@shared/constants/routes-constant';
import { SelectItemModel } from '@shared/models/select-item-model';

@Component({
  imports: [DatePipe, LoadingComponent, MessageErrorComponent, PaginationComponent, SelectSearchComponent, ButtonComponent, RadioBooleanComponent],
  selector: 'app-permission-list-page',
  templateUrl: './permission-list-page.html',
})
export class PermissionListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly collaboratorService = inject(CollaboratorService);
  private readonly permissionService = inject(PermissionService);
  private readonly sessionService = inject(SessionService);
  private readonly confirmService = inject(ConfirmService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();
  protected readonly selectedCollaborator = signal<Collaborator | null>(null);
  protected readonly selectedYear = signal<number>(new Date().getFullYear());
  /** 'year' = filtra por el año elegido; 'all' = todos los años. */
  protected readonly yearMode = signal<'year' | 'all'>('year');
  protected readonly mutationError = signal<string | null>(null);
  protected readonly isAdmin = computed<boolean>(() =>
    this.sessionService.user()?.user_role.name === USER_ROLE.ADMIN,
  );
  // Por ahora Director/a y Secretario/a comparten permisos; se separan si hace falta.
  protected readonly canManage = computed<boolean>(() => {
    const role = this.sessionService.user()?.user_role.name;
    return role === USER_ROLE.ADMIN || role === USER_ROLE.DIRECTOR || role === USER_ROLE.SECRETARY;
  });

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected readonly collaboratorCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.collaboratorService.getAll(1, 100),
  });

  protected readonly permissionListRX = rxResource({
    params: () => ({
      collaboratorId: this.selectedCollaborator()?.id_collaborator ?? null,
      year: this.yearMode() === 'year' ? this.selectedYear() : null,
      page: this.pagination.currentPage(),
      limit: this.pagination.limit(),
    }),
    stream: ({ params }) =>
      this.permissionService.getPermissions(params.collaboratorId, params.year, params.page, params.limit),
  });

  protected readonly summaryRX = rxResource({
    params: () => {
      const collaborator = this.selectedCollaborator();
      return collaborator && this.yearMode() === 'year'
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
    const input = event.target as HTMLInputElement;
    const year = Math.trunc(Number(input.value));
    // Solo años válidos (alineado con el rango del back): si no, se restaura el actual.
    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      input.value = String(this.selectedYear());
      return;
    }
    input.value = String(year);
    this.selectedYear.set(year);
    this.pagination.currentPage.set(1);
  }

  protected onYearModeChange(mode: 'year' | 'all'): void {
    this.yearMode.set(mode);
    this.pagination.currentPage.set(1);
  }

  protected onCreate(): void {
    this.router.navigate(['/', ROUTES.PERMISSIONS, 'new']);
  }

  protected onRefresh(): void {
    this.permissionListRX.reload();
    this.summaryRX.reload();
  }

  protected onGrant(item: Permission): void {
    this.mutationError.set(null);
    this.permissionService.grantPermission(item.id_permission).subscribe({
      next: () => {
        this.toastService.show('Permiso concedido correctamente');
        this.onRefresh();
      },
      error: (error) => this.mutationError.set(this.describe(error)),
    });
  }

  protected async onCancel(item: Permission): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Cancelar permiso',
      message: '¿Cancelar este permiso? Si estaba concedido, se liberan sus días.',
    });
    if (!confirmed) return;

    this.mutationError.set(null);
    this.permissionService.cancelPermission(item.id_permission).subscribe({
      next: () => {
        this.toastService.show('Permiso cancelado correctamente');
        this.onRefresh();
      },
      error: (error) => this.mutationError.set(this.describe(error)),
    });
  }

  protected onDetail(item: Permission): void {
    this.router.navigate(['/', ROUTES.PERMISSIONS, item.id_permission]);
  }

  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }

  private readonly statusBadge: Record<string, string> = {
    Solicitado: 'badge-secondary',
    Concedido: 'badge-success',
    Cancelado: 'badge-error',
  };

  protected statusClass(name: string): string {
    return this.statusBadge[name] ?? 'badge-neutral';
  }
}
