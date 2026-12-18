import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ConfirmService } from '@core/services/confirm-service';
import { ToastService } from '@core/services/toast-service';
import { PositionFormComponent } from '@features/positions/components/position-form-component/position-form-component';
import { Position, PositionRequest } from '@features/positions/models/position-models';
import { PositionService } from '@features/positions/services/position-service';
import { environment } from '@environments/environment';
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
    PositionFormComponent, ButtonComponent, IsEnabledComponent,
    LoadingComponent, MessageErrorComponent, PaginationComponent, InputLimitComponent, InputSearchComponent,
  ],
  selector: 'app-position-list-page',
  templateUrl: './position-list-page.html',
})
export class PositionListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly positionService = inject(PositionService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();

  private readonly positionListRX = rxResource({
    params: () => this.pagination.payload(),
    stream: ({ params }) => this.positionService.getPositions(params.page, params.limit, params.search),
  });

  protected readonly positions = {
    dataList: computed<Position[]>(() => this.positionListRX.value()?.items ?? []),
    total: computed<number>(() => this.positionListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>
      Math.max(1, Math.ceil((this.positionListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.positionListRX.isLoading()),
    listErrorMessage: computed<string | null>(() =>
      this.positionListRX.error() ? 'No se pudo cargar la lista de cargos.' : null),
    isSaving: signal<boolean>(false),
    showModal: signal<boolean>(false),
    selectedItem: signal<Position | null>(null),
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
    this.positionListRX.reload();
  }

  protected onExport(): void {
    window.location.href = `${environment.apiUrl}/export/positions`;
  }

  protected onCreate(): void {
    this.positions.selectedItem.set(null);
    this.positions.mutationError.set(null);
    this.positions.showModal.set(true);
  }

  protected onEdit(item: Position): void {
    this.positions.selectedItem.set(item);
    this.positions.mutationError.set(null);
    this.positions.showModal.set(true);
  }

  protected onClear(): void {
    this.positions.showModal.set(false);
    this.positions.selectedItem.set(null);
    this.positions.mutationError.set(null);
  }

  protected onSubmit(event: { id: number; data: PositionRequest }): void {
    this.positions.isSaving.set(true);
    this.positions.mutationError.set(null);

    const action = event.id === 0
      ? this.positionService.createPosition(event.data)
      : this.positionService.updatePosition(event.id, event.data);

    action.pipe(finalize(() => this.positions.isSaving.set(false))).subscribe({
      next: () => {
        this.toastService.show(event.id === 0 ? 'Cargo creado correctamente' : 'Cargo actualizado correctamente');
        this.onClear();
        this.positionListRX.reload();
      },
      error: (error) => this.positions.mutationError.set(this.describe(error)),
    });
  }

  protected onToggle(item: Position): void {
    this.positionService.setPositionEnabled(item.id_position, !item.is_enabled).subscribe({
      next: () => {
        this.toastService.show(item.is_enabled ? 'Cargo desactivado' : 'Cargo activado');
        this.positionListRX.reload();
      },
      error: (error) => this.positions.mutationError.set(this.describe(error)),
    });
  }

  protected async onDelete(item: Position): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar cargo',
      message: `¿Eliminar el cargo "${item.name}"? Esta acción no se puede deshacer.`,
    });
    if (!confirmed) return;

    this.positionService.deletePosition(item.id_position).subscribe({
      next: () => {
        this.toastService.show('Cargo eliminado correctamente');
        this.positionListRX.reload();
      },
      error: (error) => this.positions.mutationError.set(this.describe(error)),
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
