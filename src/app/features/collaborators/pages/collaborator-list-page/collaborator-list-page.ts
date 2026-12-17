import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ConfirmService } from '@core/services/confirm-service';
import { ToastService } from '@core/services/toast-service';
import { CollaboratorFormComponent } from '@features/collaborators/components/collaborator-form-component/collaborator-form-component';
import { Collaborator, CollaboratorRequest, UnionStatus } from '@features/collaborators/models/collaborator-models';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { Area } from '@features/areas/models/area-models';
import { AreaService } from '@features/areas/services/area-service';
import { WorkPlace } from '@features/work-places/models/work-place-models';
import { WorkPlaceService } from '@features/work-places/services/work-place-service';
import { PaginationState } from '@shared/base/pagination-state';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { PaginationComponent } from '@shared/components/pagination-component/pagination-component';
import { InputLimitComponent } from '@shared/components/input-limit-component/input-limit-component';
import { InputSearchComponent } from '@shared/components/input-search-component/input-search-component';
import { SelectSearchComponent } from '@shared/components/select-search-component/select-search-component';
import { SelectItemModel } from '@shared/models/select-item-model';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [
    LoadingComponent, PaginationComponent, InputLimitComponent, InputSearchComponent,
    SelectSearchComponent, ButtonComponent, MessageErrorComponent, CollaboratorFormComponent,
  ],
  selector: 'app-collaborator-list-page',
  templateUrl: './collaborator-list-page.html',
})
export class CollaboratorListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly collaboratorService = inject(CollaboratorService);
  private readonly workPlaceService = inject(WorkPlaceService);
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();
  protected readonly selectedAreaId = signal<number | null>(null);
  protected readonly selectedWorkPlaceId = signal<number | null>(null);

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected readonly collaboratorPaginationListRX = rxResource({
    params: () => ({
      ...this.pagination.payload(),
      areaId: this.selectedAreaId(),
      workPlaceId: this.selectedWorkPlaceId(),
    }),
    stream: ({ params }) => this.collaboratorService.getAll(
      params.page, params.limit, params.search, params.areaId, params.workPlaceId,
    ),
  });

  protected readonly unionStatusCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.collaboratorService.getUnionStatuses(),
  });

  protected readonly areaCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.areaService.getAreas(1, 100),
  });

  protected readonly workPlaceCatalogRX = rxResource({
    params: () => this.selectedAreaId(),
    stream: ({ params }) => this.workPlaceService.getWorkPlaces(1, 100, '', params),
  });

  protected readonly collaborators = {
    dataList: computed<Collaborator[]>(() => this.collaboratorPaginationListRX.value()?.items ?? []),
    total: computed<number>(() => this.collaboratorPaginationListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>
      Math.max(1, Math.ceil((this.collaboratorPaginationListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.collaboratorPaginationListRX.isLoading()),
    listErrorMessage: computed<string | null>(() =>
      this.collaboratorPaginationListRX.error() ? 'No se pudo cargar la lista de colaboradores.' : null),
    isSaving: signal<boolean>(false),
    showModal: signal<boolean>(false),
    selectedItem: signal<Collaborator | null>(null),
    mutationError: signal<string | null>(null),
  };

  protected readonly unionStatuses = computed<UnionStatus[]>(() => this.unionStatusCatalogRX.value() ?? []);
  protected readonly areas = computed<Area[]>(() => this.areaCatalogRX.value()?.items ?? []);
  protected readonly workPlaces = computed<WorkPlace[]>(() => this.workPlaceCatalogRX.value()?.items ?? []);
  protected readonly areaItems = computed<SelectItemModel[]>(() =>
    this.areas().map((area) => ({ id: area.id_area, label: area.name })),
  );
  protected readonly workPlaceItems = computed<SelectItemModel[]>(() =>
    this.workPlaces().map((workPlace) => ({
      id: workPlace.id_work_place,
      label: workPlace.name,
    })),
  );

  //-- HANDLERS --------------------------------------------------------------
  protected onSearchChange(search: string): void {
    this.pagination.search.set(search);
    this.pagination.currentPage.set(1);
  }

  protected onLimitChange(limit: number | null): void {
    this.pagination.limit.set(limit ?? 10);
    this.pagination.currentPage.set(1);
  }

  protected onAreaChange(areaId: number | null): void {
    this.selectedAreaId.set(areaId);
  }

  protected onAreaSelect(item: SelectItemModel | null): void {
    this.selectedAreaId.set(item?.id ?? null);
    this.selectedWorkPlaceId.set(null);
    this.pagination.currentPage.set(1);
  }

  protected onWorkPlaceSelect(item: SelectItemModel | null): void {
    this.selectedWorkPlaceId.set(item?.id ?? null);
    this.pagination.currentPage.set(1);
  }

  protected onRefresh(): void {
    this.collaboratorPaginationListRX.reload();
  }

  protected onCreate(): void {
    this.collaborators.selectedItem.set(null);
    this.collaborators.mutationError.set(null);
    this.collaborators.showModal.set(true);
  }

  protected onEdit(item: Collaborator): void {
    this.collaborators.selectedItem.set(item);
    this.collaborators.mutationError.set(null);
    this.collaborators.showModal.set(true);
  }

  protected onClear(): void {
    this.collaborators.showModal.set(false);
    this.collaborators.selectedItem.set(null);
    this.collaborators.mutationError.set(null);
    this.selectedAreaId.set(null);
    this.selectedWorkPlaceId.set(null);
  }

  protected onSubmit(event: { id: number; data: CollaboratorRequest }): void {
    this.collaborators.isSaving.set(true);
    this.collaborators.mutationError.set(null);

    const action = event.id === 0
      ? this.collaboratorService.create(event.data)
      : this.collaboratorService.update(event.id, event.data);

    action.pipe(finalize(() => this.collaborators.isSaving.set(false))).subscribe({
      next: () => {
        this.toastService.show(event.id === 0 ? 'Colaborador creado correctamente' : 'Colaborador actualizado correctamente');
        this.onClear();
        this.collaboratorPaginationListRX.reload();
      },
      error: (error) => this.collaborators.mutationError.set(this.describe(error)),
    });
  }

  protected async onDelete(item: Collaborator): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar colaborador',
      message: `¿Eliminar a "${item.first_name} ${item.last_name}"? Esta acción no se puede deshacer.`,
    });
    if (!confirmed) return;

    this.collaboratorService.delete(item.id_collaborator).subscribe({
      next: () => {
        this.toastService.show('Colaborador eliminado correctamente');
        this.collaboratorPaginationListRX.reload();
      },
      error: (error) => this.collaborators.mutationError.set(this.describe(error)),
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
