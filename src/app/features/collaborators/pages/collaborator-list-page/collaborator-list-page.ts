import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ConfirmService } from '@core/services/confirm-service';
import { SessionService } from '@core/services/session-service';
import { ToastService } from '@core/services/toast-service';
import { CollaboratorFormComponent } from '@features/collaborators/components/collaborator-form-component/collaborator-form-component';
import { Collaborator, CollaboratorRequest } from '@features/collaborators/models/collaborator-models';
import { UnionStatus } from '@features/union-statuses/models/union-status-models';
import { Position } from '@features/positions/models/position-models';
import { PositionService } from '@features/positions/services/position-service';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { Area } from '@features/areas/models/area-models';
import { AreaService } from '@features/areas/services/area-service';
import { WorkPlace } from '@features/work-places/models/work-place-models';
import { WorkPlaceService } from '@features/work-places/services/work-place-service';
import { PaginationState } from '@shared/base/pagination-state';
import { USER_ROLE } from '@shared/constants/routes-constant';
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
  private readonly positionService = inject(PositionService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);
  private readonly sessionService = inject(SessionService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();
  /** Filtros del listado: el lugar manda y fija el área. */
  protected readonly filterAreaId = signal<number | null>(null);
  protected readonly filterWorkPlaceId = signal<number | null>(null);
  /** Área elegida en el formulario: limita los lugares disponibles para asignar. */
  protected readonly formAreaId = signal<number | null>(null);
  protected readonly isAdmin = computed<boolean>(() =>
    this.sessionService.user()?.user_role.name === USER_ROLE.ADMIN,
  );

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected readonly collaboratorPaginationListRX = rxResource({
    params: () => ({
      ...this.pagination.payload(),
      areaId: this.filterAreaId(),
      workPlaceId: this.filterWorkPlaceId(),
    }),
    stream: ({ params }) => this.collaboratorService.getAll(
      params.page, params.limit, params.search, params.areaId, params.workPlaceId,
    ),
  });

  protected readonly unionStatusCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.collaboratorService.getUnionStatuses(),
  });

  protected readonly positionCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.positionService.getPositions(1, 100),
  });

  protected readonly areaCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.areaService.getAreas(1, 100),
  });

  /** Catálogo del filtro de lugar: siempre completo (el lugar manda). */
  protected readonly workPlaceFilterCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.workPlaceService.getWorkPlaces(1, 100),
  });

  /** Catálogo del formulario: se limita al área elegida. */
  protected readonly workPlaceFormCatalogRX = rxResource({
    params: () => this.formAreaId(),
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
  protected readonly positions = computed<Position[]>(() => this.positionCatalogRX.value()?.items ?? []);
  protected readonly areas = computed<Area[]>(() => this.areaCatalogRX.value()?.items ?? []);
  protected readonly workPlaces = computed<WorkPlace[]>(() => this.workPlaceFormCatalogRX.value()?.items ?? []);
  protected readonly areaItems = computed<SelectItemModel[]>(() =>
    this.areas().map((area) => ({ id: area.id_area, label: area.name })),
  );
  protected readonly workPlaceFilterItems = computed<SelectItemModel[]>(() =>
    (this.workPlaceFilterCatalogRX.value()?.items ?? []).map((workPlace) => ({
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
    this.formAreaId.set(areaId);
  }

  protected onAreaSelect(item: SelectItemModel | null): void {
    this.filterAreaId.set(item?.id ?? null);
    this.filterWorkPlaceId.set(null);
    this.pagination.currentPage.set(1);
  }

  protected onWorkPlaceSelect(item: SelectItemModel | null): void {
    this.filterWorkPlaceId.set(item?.id ?? null);
    // El lugar manda: al elegirlo se fija el área a la que pertenece.
    const areaId = item
      ? this.workPlaceFilterCatalogRX.value()?.items.find((wp) => wp.id_work_place === item.id)?.area.id_area
      : null;
    if (areaId !== undefined) this.filterAreaId.set(areaId ?? null);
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
    this.formAreaId.set(null);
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

  protected areasOf(collaborator: Collaborator): Area[] {
    const unique = new Map<number, Area>();
    for (const workPlace of collaborator.work_places) {
      unique.set(workPlace.area.id_area, workPlace.area);
    }
    return [...unique.values()];
  }

  //-- METHODS --------------------------------------------------------------
  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }
}
