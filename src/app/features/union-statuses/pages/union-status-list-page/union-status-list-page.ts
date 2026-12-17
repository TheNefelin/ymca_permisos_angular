import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ConfirmService } from '@core/services/confirm-service';
import { ToastService } from '@core/services/toast-service';
import { UnionStatusFormComponent } from '@features/union-statuses/components/union-status-form-component/union-status-form-component';
import { UnionStatus, UnionStatusRequest } from '@features/union-statuses/models/union-status-models';
import { UnionStatusService } from '@features/union-statuses/services/union-status-service';
import { PaginationState } from '@shared/base/pagination-state';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { IsEnabledComponent } from '@shared/components/is-enabled-component/is-enabled-component';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { PaginationComponent } from '@shared/components/pagination-component/pagination-component';
import { InputLimitComponent } from '@shared/components/input-limit-component/input-limit-component';
import { InputSearchComponent } from '@shared/components/input-search-component/input-search-component';

@Component({
  imports: [
    UnionStatusFormComponent, ButtonComponent, IsEnabledComponent,
    LoadingComponent, MessageErrorComponent, PaginationComponent, InputLimitComponent, InputSearchComponent,
  ],
  selector: 'app-union-status-list-page',
  templateUrl: './union-status-list-page.html',
})
export class UnionStatusListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly unionStatusService = inject(UnionStatusService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();

  private readonly unionStatusListRX = rxResource({
    params: () => this.pagination.payload(),
    stream: ({ params }) => this.unionStatusService.getUnionStatuses(params.page, params.limit, params.search),
  });

  protected readonly unionStatuses = {
    dataList: computed<UnionStatus[]>(() => this.unionStatusListRX.value()?.items ?? []),
    total: computed<number>(() => this.unionStatusListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>
      Math.max(1, Math.ceil((this.unionStatusListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.unionStatusListRX.isLoading()),
    listErrorMessage: computed<string | null>(() =>
      this.unionStatusListRX.error() ? 'No se pudo cargar la lista de estatus sindicales.' : null),
    isSaving: signal<boolean>(false),
    showModal: signal<boolean>(false),
    selectedItem: signal<UnionStatus | null>(null),
    mutationError: signal<string | null>(null),
  };

  //-- HANDLERS --------------------------------------------------------------
  protected onSearchChange(search: string): void {
    this.pagination.search.set(search);
    this.pagination.currentPage.set(1);
  }

  protected onLimitChange(limit: number | null): void {
    this.pagination.limit.set(limit ?? 10);
    this.pagination.currentPage.set(1);
  }

  protected onRefresh(): void {
    this.unionStatusListRX.reload();
  }

  protected onCreate(): void {
    this.unionStatuses.selectedItem.set(null);
    this.unionStatuses.mutationError.set(null);
    this.unionStatuses.showModal.set(true);
  }

  protected onEdit(item: UnionStatus): void {
    this.unionStatuses.selectedItem.set(item);
    this.unionStatuses.mutationError.set(null);
    this.unionStatuses.showModal.set(true);
  }

  protected onClear(): void {
    this.unionStatuses.showModal.set(false);
    this.unionStatuses.selectedItem.set(null);
    this.unionStatuses.mutationError.set(null);
  }

  protected onSubmit(event: { id: number; data: UnionStatusRequest }): void {
    this.unionStatuses.isSaving.set(true);
    this.unionStatuses.mutationError.set(null);

    const action = event.id === 0
      ? this.unionStatusService.createUnionStatus(event.data)
      : this.unionStatusService.updateUnionStatus(event.id, event.data);

    action.pipe(finalize(() => this.unionStatuses.isSaving.set(false))).subscribe({
      next: () => {
        this.toastService.show(event.id === 0 ? 'Estatus sindical creado correctamente' : 'Estatus sindical actualizado correctamente');
        this.onClear();
        this.unionStatusListRX.reload();
      },
      error: (error) => this.unionStatuses.mutationError.set(this.describe(error)),
    });
  }

  protected onToggle(item: UnionStatus): void {
    this.unionStatusService.setUnionStatusEnabled(item.id_union_status, !item.is_enabled).subscribe({
      next: () => {
        this.toastService.show(item.is_enabled ? 'Estatus sindical desactivado' : 'Estatus sindical activado');
        this.unionStatusListRX.reload();
      },
      error: (error) => this.unionStatuses.mutationError.set(this.describe(error)),
    });
  }

  protected async onDelete(item: UnionStatus): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar estatus sindical',
      message: `¿Eliminar el estatus "${item.name}"? Esta acción no se puede deshacer.`,
    });
    if (!confirmed) return;

    this.unionStatusService.deleteUnionStatus(item.id_union_status).subscribe({
      next: () => {
        this.toastService.show('Estatus sindical eliminado correctamente');
        this.unionStatusListRX.reload();
      },
      error: (error) => this.unionStatuses.mutationError.set(this.describe(error)),
    });
  }

  //-- METHODS --------------------------------------------------------------
  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }
}
