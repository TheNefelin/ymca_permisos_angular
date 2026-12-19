import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Area } from '@features/areas/models/area-models';
import { PermissionById, PermissionSummary } from '@features/permissions/models/permission-models';
import { PermissionService } from '@features/permissions/services/permission-service';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { ROUTES } from '@shared/constants/routes-constant';

@Component({
  imports: [DatePipe, ButtonComponent, LoadingComponent, MessageErrorComponent],
  selector: 'app-permission-detail-page',
  templateUrl: './permission-detail-page.html',
})
export class PermissionDetailPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly permissionService = inject(PermissionService);

  //-- STATES ---------------------------------------------------------------
  private readonly permissionId = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly permissionRX = rxResource({
    params: () => this.permissionId,
    stream: ({ params }) => this.permissionService.getPermissionById(params),
  });

  protected readonly permission = computed<PermissionById | null>(
    () => this.permissionRX.value() ?? null,
  );

  protected readonly year = computed<number | null>(() => {
    const details = this.permission()?.details ?? [];
    return details.length ? Number(details[0].permission_date.slice(0, 4)) : null;
  });

  /** Áreas distintas de los lugares de trabajo del colaborador. */
  protected readonly areas = computed<Area[]>(() => {
    const unique = new Map<number, Area>();
    for (const workPlace of this.permission()?.collaborator.work_places ?? []) {
      unique.set(workPlace.area.id_area, workPlace.area);
    }
    return [...unique.values()];
  });

  protected readonly summaryRX = rxResource({
    params: () => {
      const item = this.permission();
      const year = this.year();
      return item && year ? { collaboratorId: item.collaborator.id_collaborator, year } : undefined;
    },
    stream: ({ params }) => this.permissionService.getSummary(params.collaboratorId, params.year),
  });

  protected readonly summary = computed<PermissionSummary | null>(() => this.summaryRX.value() ?? null);

  /** Tope - concedidos - solicitados (resto proyectado del año). */
  protected readonly requestedDays = computed<number>(() => this.permission()?.total_days ?? 0);

  protected readonly remainingDays = computed<number>(() => {
    const total = this.summary();
    if (!total) return 0;
    // Si este permiso ya está concedido, sus días ya están en used_days.
    const alreadyCounted = this.permission()?.permission_status.counts_toward_limit ?? false;
    const discount = alreadyCounted ? 0 : this.requestedDays();
    return Math.round((total.limit_days - total.used_days - discount) * 10) / 10;
  });

  //-- HANDLERS --------------------------------------------------------------
  protected onExportPdf(): void {
    // El diálogo del navegador permite "Guardar como PDF".
    window.print();
  }

  protected onBack(): void {
    this.router.navigate(['/', ROUTES.PERMISSIONS]);
  }
}
