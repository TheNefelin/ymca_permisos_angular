import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ConfirmService } from '@core/services/confirm-service';
import { ToastService } from '@core/services/toast-service';
import { WorkPlaceFormComponent } from '@features/work-places/components/work-place-form-component/work-place-form-component';
import { Area } from '@features/areas/models/area-models';
import { AreaService } from '@features/areas/services/area-service';
import { WorkPlace, WorkPlaceRequest } from '@features/work-places/models/work-place-models';
import { WorkPlaceService } from '@features/work-places/services/work-place-service';
import { environment } from '@environments/environment';
import { PaginationState } from '@shared/base/pagination-state';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { IsEnabledComponent } from '@shared/components/is-enabled-component/is-enabled-component';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { PaginationComponent } from '@shared/components/pagination-component/pagination-component';
import { InputLimitComponent } from '@shared/components/input-limit-component/input-limit-component';
import { InputSearchComponent } from '@shared/components/input-search-component/input-search-component';
import { SelectSearchComponent } from '@shared/components/select-search-component/select-search-component';
import { SelectItemModel } from '@shared/models/select-item-model';

@Component({
  imports: [
    IsEnabledComponent, LoadingComponent, MessageErrorComponent,
    PaginationComponent, InputLimitComponent, InputSearchComponent, ButtonComponent, WorkPlaceFormComponent,
    SelectSearchComponent
],
  selector: 'app-work-place-list-page',
  templateUrl: './work-place-list-page.html',
})
export class WorkPlaceListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly workPlaceService = inject(WorkPlaceService);
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();
  protected readonly selectedAreaId = signal<number | null>(null);

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected readonly areaCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.areaService.getAreas(1, 100),
  });

  protected readonly workPlacePaginationListRX = rxResource({
    params: () => ({ ...this.pagination.payload(), areaId: this.selectedAreaId() }),
    stream: ({ params }) => this.workPlaceService.getWorkPlaces(
      params.page, params.limit, params.search, params.areaId,
    ),
  });

  protected readonly areas = computed<Area[]>(() => this.areaCatalogRX.value()?.items ?? []);
  protected readonly areaItems = computed<SelectItemModel[]>(() =>
    this.areas().map((area) => ({ id: area.id_area, label: area.name })),
  );
  protected readonly workPlaces = {
    dataList: computed<WorkPlace[]>(() => this.workPlacePaginationListRX.value()?.items ?? []),
    total: computed<number>(() => this.workPlacePaginationListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>
      Math.max(1, Math.ceil((this.workPlacePaginationListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.workPlacePaginationListRX.isLoading()),
    listErrorMessage: computed<string | null>(() =>
      this.workPlacePaginationListRX.error() ? 'No se pudo cargar la lista de lugares de trabajo.' : null),
    isSaving: signal<boolean>(false),
    showModal: signal<boolean>(false),
    selectedItem: signal<WorkPlace | null>(null),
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

  protected onAreaSelect(item: SelectItemModel | null): void {
    this.selectedAreaId.set(item?.id ?? null);
    this.pagination.currentPage.set(1);
  }

  protected onRefresh(): void {
    this.workPlacePaginationListRX.reload();
  }

  protected onExport(): void {
    window.location.href = `${environment.apiUrl}/export/work_places`;
  }

  protected onCreate(): void {
    this.workPlaces.selectedItem.set(null);
    this.workPlaces.mutationError.set(null);
    this.workPlaces.showModal.set(true);
  }

  protected onEdit(item: WorkPlace): void {
    this.workPlaces.selectedItem.set(item);
    this.workPlaces.mutationError.set(null);
    this.workPlaces.showModal.set(true);
  }

  protected onClear(): void {
    this.workPlaces.showModal.set(false);
    this.workPlaces.selectedItem.set(null);
    this.workPlaces.mutationError.set(null);
  }

  protected onSubmit(event: { id: number; data: WorkPlaceRequest }): void {
    this.workPlaces.isSaving.set(true);
    this.workPlaces.mutationError.set(null);

    const action = event.id === 0
      ? this.workPlaceService.createWorkPlace(event.data)
      : this.workPlaceService.updateWorkPlace(event.id, event.data);

    action.pipe(finalize(() => this.workPlaces.isSaving.set(false))).subscribe({
      next: () => {
        this.toastService.show(event.id === 0 ? 'Lugar de trabajo creado correctamente' : 'Lugar de trabajo actualizado correctamente');
        this.onClear();
        this.workPlacePaginationListRX.reload();
      },
      error: (error) => this.workPlaces.mutationError.set(this.describe(error)),
    });
  }

  protected onToggle(item: WorkPlace): void {
    this.workPlaceService.setWorkPlaceEnabled(item.id_work_place, !item.is_enabled).subscribe({
      next: () => {
        this.toastService.show(item.is_enabled ? 'Lugar de trabajo desactivado' : 'Lugar de trabajo activado');
        this.workPlacePaginationListRX.reload();
      },
      error: (error) => this.workPlaces.mutationError.set(this.describe(error)),
    });
  }

  protected async onDelete(item: WorkPlace): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar lugar de trabajo',
      message: `¿Eliminar "${item.name}"? Esta acción no se puede deshacer.`,
    });
    if (!confirmed) return;

    this.workPlaceService.deleteWorkPlace(item.id_work_place).subscribe({
      next: () => {
        this.toastService.show('Lugar de trabajo eliminado correctamente');
        this.workPlacePaginationListRX.reload();
      },
      error: (error) => this.workPlaces.mutationError.set(this.describe(error)),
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
