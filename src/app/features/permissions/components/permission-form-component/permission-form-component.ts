import { Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import {
  PermissionCatalogs, PermissionDetailRequest, PermissionPeriod, PermissionRequest,
} from '@features/permissions/models/permission-models';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { SelectSearchComponent } from '@shared/components/select-search-component/select-search-component';
import { SelectItemModel } from '@shared/models/select-item-model';

interface DetailRow {
  permissionDate: string;
  permissionPeriodId: number;
}

@Component({
  imports: [ButtonComponent, MessageErrorComponent, SelectSearchComponent],
  selector: 'app-permission-form-component',
  templateUrl: './permission-form-component.html',
})
export class PermissionFormComponent {
  //-- INPUTS / OUTPUTS -------------------------------------------------------
  readonly collaboratorItems = input<SelectItemModel[]>([]);
  readonly catalogs = input<PermissionCatalogs | null>(null);
  readonly isSaving = input<boolean>(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<PermissionRequest>();
  readonly closed = output<void>();

  //-- STATES ---------------------------------------------------------------
  protected readonly selectedCollaborator = signal<SelectItemModel | null>(null);
  protected readonly reason = signal<string>('');
  protected readonly rows = signal<DetailRow[]>([{ permissionDate: '', permissionPeriodId: 0 }]);
  protected readonly fieldErrors = signal<Record<string, string>>({});

  //-- COMPUTED -------------------------------------------------------------
  protected readonly periods = computed<PermissionPeriod[]>(() => this.catalogs()?.periods ?? []);

  protected readonly totalDays = computed<number>(() => {
    const values = new Map(this.periods().map((period) => [period.id_permission_period, period.value]));
    return this.rows().reduce((sum, row) => sum + (values.get(row.permissionPeriodId) ?? 0), 0);
  });

  constructor() {
    // Cuando llega el catálogo, toda fila sin jornada toma la primera por defecto.
    effect(() => {
      const periods = this.periods();
      if (!periods.length) return;
      const firstId = periods[0].id_permission_period;
      untracked(() =>
        this.rows.update((rows) =>
          rows.map((row) => (row.permissionPeriodId === 0 ? { ...row, permissionPeriodId: firstId } : row)),
        ),
      );
    });
  }

  //-- HANDLERS -------------------------------------------------------------
  protected onCollaboratorSelect(item: SelectItemModel | null): void {
    this.selectedCollaborator.set(item);
    this.clearError('collaborator');
  }

  protected onReasonChange(value: string): void {
    this.reason.set(value);
  }

  protected onRowDateChange(index: number, value: string): void {
    this.updateRow(index, { permissionDate: value });
  }

  protected onRowPeriodChange(index: number, value: string): void {
    this.updateRow(index, { permissionPeriodId: Number(value) });
  }

  protected addRow(): void {
    const periodId = this.periods()[0]?.id_permission_period ?? 0;
    this.rows.update((rows) => [...rows, { permissionDate: '', permissionPeriodId: periodId }]);
  }

  protected removeRow(index: number): void {
    if (this.rows().length === 1) return;
    this.rows.update((rows) => rows.filter((_, i) => i !== index));
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const errors = this.validateFormOnSubmit();
    this.fieldErrors.set(errors);
    if (Object.keys(errors).length > 0) return;

    this.submitted.emit({
      collaborator_id: this.selectedCollaborator()!.id,
      reason: this.reason().trim() || null,
      details: this.rows().map<PermissionDetailRequest>((row) => ({
        permission_date: row.permissionDate,
        permission_period_id: row.permissionPeriodId,
      })),
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }

  //-- METHODS --------------------------------------------------------------
  private updateRow(index: number, patch: Partial<DetailRow>): void {
    this.rows.update((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
    this.clearError('rows');
  }

  private clearError(field: string): void {
    if (!this.fieldErrors()[field]) return;
    const errors = { ...this.fieldErrors() };
    delete errors[field];
    this.fieldErrors.set(errors);
  }

  private validateFormOnSubmit(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!this.selectedCollaborator()) errors['collaborator'] = 'Selecciona un colaborador';

    const rows = this.rows();
    if (rows.some((row) => !row.permissionDate || !row.permissionPeriodId)) {
      errors['rows'] = 'Completa fecha y jornada en cada fila';
      return errors;
    }

    // Por fecha: sin jornadas repetidas y suma ≤ 1 día
    // (1 completa, o a lo más 1 AM + 1 PM).
    const values = new Map(this.periods().map((period) => [period.id_permission_period, period.value]));
    const seen = new Set<string>();
    const totalByDate = new Map<string, number>();
    for (const row of rows) {
      const key = `${row.permissionDate}-${row.permissionPeriodId}`;
      if (seen.has(key)) {
        errors['rows'] = 'No se puede repetir la misma jornada en la misma fecha';
        break;
      }
      seen.add(key);

      const total = (totalByDate.get(row.permissionDate) ?? 0) + (values.get(row.permissionPeriodId) ?? 0);
      totalByDate.set(row.permissionDate, total);
      if (total > 1.0001) {
        errors['rows'] = 'En una fecha solo se permite 1 jornada completa o 1 AM + 1 PM';
        break;
      }
    }

    return errors;
  }
}
