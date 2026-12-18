import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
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
  protected readonly remainingDays = computed<number>(() => {
    const total = this.summary();
    if (!total) return 0;
    return Math.round((total.limit_days - total.used_days - total.pending_days) * 10) / 10;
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
