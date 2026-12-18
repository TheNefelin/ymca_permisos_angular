import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ToastService } from '@core/services/toast-service';
import { CollaboratorFormComponent } from '@features/collaborators/components/collaborator-form-component/collaborator-form-component';
import { Collaborator, CollaboratorRequest } from '@features/collaborators/models/collaborator-models';
import { UnionStatus } from '@features/union-statuses/models/union-status-models';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { Area } from '@features/areas/models/area-models';
import { AreaService } from '@features/areas/services/area-service';
import { Position } from '@features/positions/models/position-models';
import { PositionService } from '@features/positions/services/position-service';
import { WorkPlace } from '@features/work-places/models/work-place-models';
import { WorkPlaceService } from '@features/work-places/services/work-place-service';
import { ROUTES } from '@shared/constants/routes-constant';

@Component({
  imports: [CollaboratorFormComponent],
  selector: 'app-collaborator-form-page',
  templateUrl: './collaborator-form-page.html',
})
export class CollaboratorFormPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly collaboratorService = inject(CollaboratorService);
  private readonly areaService = inject(AreaService);
  private readonly workPlaceService = inject(WorkPlaceService);
  private readonly positionService = inject(PositionService);
  private readonly toastService = inject(ToastService);

  //-- STATES ---------------------------------------------------------------
  private readonly collaboratorId = Number(this.route.snapshot.paramMap.get('id') ?? 0);
  protected readonly isEdit = this.collaboratorId > 0;
  protected readonly isSaving = signal<boolean>(false);
  protected readonly mutationError = signal<string | null>(null);

  // FETCH-SERVICES-STATES --------------------------------------------------
  private readonly collaboratorRX = rxResource({
    params: () => (this.collaboratorId > 0 ? this.collaboratorId : undefined),
    stream: ({ params }) => this.collaboratorService.getById(params),
  });

  protected readonly collaborator = computed<Collaborator | null>(
    () => this.collaboratorRX.value() ?? null,
  );

  /** Área elegida: limita los lugares disponibles para asignar. */
  protected readonly formAreaId = linkedSignal<Collaborator | null, number | null>({
    source: this.collaborator,
    computation: (item) => item?.work_places[0]?.area.id_area ?? null,
  });

  private readonly unionStatusCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.collaboratorService.getUnionStatuses(),
  });

  private readonly positionCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.positionService.getPositions(1, 100),
  });

  private readonly areaCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.areaService.getAreas(1, 100),
  });

  private readonly workPlaceCatalogRX = rxResource({
    // Sin área elegida no se carga ningún lugar.
    params: () => this.formAreaId() ?? undefined,
    stream: ({ params }) => this.workPlaceService.getWorkPlaces(1, 100, '', params),
  });

  protected readonly unionStatuses = computed<UnionStatus[]>(() => this.unionStatusCatalogRX.value() ?? []);
  protected readonly positions = computed<Position[]>(() => this.positionCatalogRX.value()?.items ?? []);
  protected readonly areas = computed<Area[]>(() => this.areaCatalogRX.value()?.items ?? []);
  protected readonly workPlaces = computed<WorkPlace[]>(() => this.workPlaceCatalogRX.value()?.items ?? []);

  //-- HANDLERS --------------------------------------------------------------
  protected onAreaChange(areaId: number | null): void {
    this.formAreaId.set(areaId);
  }

  protected onSubmit(event: { id: number; data: CollaboratorRequest }): void {
    this.isSaving.set(true);
    this.mutationError.set(null);

    const action = event.id === 0
      ? this.collaboratorService.create(event.data)
      : this.collaboratorService.update(event.id, event.data);

    action.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: () => {
        this.toastService.show(
          event.id === 0 ? 'Colaborador creado correctamente' : 'Colaborador actualizado correctamente',
        );
        this.router.navigate(['/', ROUTES.COLLABORATORS]);
      },
      error: (error) => this.mutationError.set(this.describe(error)),
    });
  }

  protected onClose(): void {
    this.router.navigate(['/', ROUTES.COLLABORATORS]);
  }

  //-- METHODS --------------------------------------------------------------
  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }
}
