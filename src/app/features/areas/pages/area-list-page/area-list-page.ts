import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ConfirmService } from '@core/services/confirm-service';
import { ToastService } from '@core/services/toast-service';
import { AreaFormComponent } from '@features/areas/components/area-form-component/area-form-component';
import { Area, AreaRequest } from '@features/areas/models/area-models';
import { AreaService } from '@features/areas/services/area-service';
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
    AreaFormComponent, ButtonComponent, IsEnabledComponent,
    LoadingComponent, MessageErrorComponent, PaginationComponent, InputLimitComponent, InputSearchComponent,
  ],
  selector: 'app-area-list-page',
  templateUrl: './area-list-page.html',
})
export class AreaListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();

  private readonly areaListRX = rxResource({
    params: () => this.pagination.payload(),
    stream: ({ params }) => this.areaService.getAreas(params.page, params.limit, params.search),
  });

  protected readonly areas = {
    dataList: computed<Area[]>(() => this.areaListRX.value()?.items ?? []),
    total: computed<number>(() => this.areaListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>
      Math.max(1, Math.ceil((this.areaListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.areaListRX.isLoading()),
    listErrorMessage: computed<string | null>(() =>
      this.areaListRX.error() ? 'No se pudo cargar la lista de áreas.' : null),
    isSaving: signal<boolean>(false),
    showModal: signal<boolean>(false),
    selectedItem: signal<Area | null>(null),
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
    this.areaListRX.reload();
  }

  protected onCreate(): void {
    this.areas.selectedItem.set(null);
    this.areas.mutationError.set(null);
    this.areas.showModal.set(true);
  }

  protected onEdit(item: Area): void {
    this.areas.selectedItem.set(item);
    this.areas.mutationError.set(null);
    this.areas.showModal.set(true);
  }

  protected onClear(): void {
    this.areas.showModal.set(false);
    this.areas.selectedItem.set(null);
    this.areas.mutationError.set(null);
  }

  protected onSubmit(event: { id: number; data: AreaRequest }): void {
    this.areas.isSaving.set(true);
    this.areas.mutationError.set(null);

    const action = event.id === 0
      ? this.areaService.createArea(event.data)
      : this.areaService.updateArea(event.id, event.data);

    action.pipe(finalize(() => this.areas.isSaving.set(false))).subscribe({
      next: () => {
        this.toastService.show(event.id === 0 ? 'Área creada correctamente' : 'Área actualizada correctamente');
        this.onClear();
        this.areaListRX.reload();
      },
      error: (error) => this.areas.mutationError.set(this.describe(error)),
    });
  }

  protected onToggle(item: Area): void {
    this.areaService.setAreaEnabled(item.id_area, !item.is_enabled).subscribe({
      next: () => {
        this.toastService.show(item.is_enabled ? 'Área desactivada' : 'Área activada');
        this.areaListRX.reload();
      },
      error: (error) => this.areas.mutationError.set(this.describe(error)),
    });
  }

  protected async onDelete(item: Area): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar área',
      message: `¿Eliminar el área "${item.name}"? Esta acción no se puede deshacer.`,
    });
    if (!confirmed) return;

    this.areaService.deleteArea(item.id_area).subscribe({
      next: () => {
        this.toastService.show('Área eliminada correctamente');
        this.areaListRX.reload();
      },
      error: (error) => this.areas.mutationError.set(this.describe(error)),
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
