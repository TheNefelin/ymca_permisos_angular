import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Collaborator, CollaboratorRequest } from '@features/collaborators/models/collaborator-models';
import { UnionStatus } from '@features/union-statuses/models/union-status-models';
import { Position } from '@features/positions/models/position-models';
import { Area } from '@features/areas/models/area-models';
import { WorkPlace } from '@features/work-places/models/work-place-models';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { isValidRut } from '@shared/utils/rut-validator';

interface CollaboratorFormValue {
  rut: string;
  firstName: string;
  lastName: string;
  maternalLastName: string;
  unionStatusId: number;
  positionId: number;
  workPlaceIds: number[];
}

const EMPTY_FORM: CollaboratorFormValue = {
  rut: '',
  firstName: '',
  lastName: '',
  maternalLastName: '',
  unionStatusId: 0,
  positionId: 0,
  workPlaceIds: [],
};

@Component({
  imports: [FormsModule, ButtonComponent, MessageErrorComponent],
  selector: 'app-collaborator-form-component',
  templateUrl: './collaborator-form-component.html',
})
export class CollaboratorFormComponent {
  //-- INPUTS / OUTPUTS -------------------------------------------------------
  readonly model = input<Collaborator | null>(null);
  readonly unionStatuses = input<UnionStatus[]>([]);
  readonly positions = input<Position[]>([]);
  readonly areas = input<Area[]>([]);
  readonly areaId = input<number | null>(null);
  readonly workPlaces = input<WorkPlace[]>([]);
  readonly isSaving = input<boolean>(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<{ id: number; data: CollaboratorRequest }>();
  readonly areaChanged = output<number | null>();
  readonly closed = output<void>();

  //-- STATES ---------------------------------------------------------------
  protected readonly formData = linkedSignal<Collaborator | null, CollaboratorFormValue>({
    source: this.model,
    computation: (item) => item
      ? {
          rut: item.rut,
          firstName: item.first_name,
          lastName: item.last_name,
          maternalLastName: item.maternal_last_name ?? '',
          unionStatusId: item.union_status.id_union_status,
          positionId: item.position?.id_position ?? 0,
          workPlaceIds: item.work_places.map((workPlace) => workPlace.id_work_place),
        }
      : { ...EMPTY_FORM },
  });
  protected readonly fieldErrors = signal<Record<string, string>>({});
  protected readonly pendingWorkPlaceId = signal<number>(0);

  //-- HANDLERS --------------------------------------------------------------
  protected onRutChange(value: string): void {
    const clean = value.replace(/\./g, '').toUpperCase().replace(/[^0-9K-]/g, '');
    const [body, ...rest] = clean.split('-');
    const dv = rest.join('').slice(0, 1);
    const hasHyphen = clean.includes('-') && body.length > 0;
    this.updateField('rut', `${body.slice(0, 8)}${hasHyphen ? `-${dv}` : ''}`);
    this.clearError('rut');
  }

  protected onRutBlur(): void {
    const rut = this.formData().rut.trim();
    if (!rut) return;
    if (!/^[0-9]{1,8}-[0-9K]$/.test(rut)) {
      this.setError('rut', 'El RUT debe tener el formato 12345678-9');
    } else if (!isValidRut(rut)) {
      this.setError('rut', 'El RUT no es válido');
    }
  }

  protected onNameChange(field: 'firstName' | 'lastName' | 'maternalLastName', value: string): void {
    this.updateField(field, value);
    this.clearError(field);
  }

  protected onUnionStatusChange(value: string): void {
    this.updateField('unionStatusId', Number(value));
    this.clearError('unionStatus');
  }

  protected onPositionChange(value: string): void {
    this.updateField('positionId', Number(value));
    this.clearError('position');
  }

  protected onAreaChange(value: string): void {
    this.areaChanged.emit(Number(value) || null);
  }

  protected toggleWorkPlace(id: number): void {
    const ids = this.formData().workPlaceIds;
    this.updateField(
      'workPlaceIds',
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  }

  protected addWorkPlace(): void {
    const id = this.pendingWorkPlaceId();
    if (!id) return;
    if (!this.formData().workPlaceIds.includes(id)) {
      this.updateField('workPlaceIds', [...this.formData().workPlaceIds, id]);
    }
    this.pendingWorkPlaceId.set(0);
  }

  protected removeWorkPlace(id: number): void {
    this.updateField(
      'workPlaceIds',
      this.formData().workPlaceIds.filter((item) => item !== id),
    );
  }

  protected workPlaceName(id: number): string {
    return this.workPlaces().find((workPlace) => workPlace.id_work_place === id)?.name ?? `#${id}`;
  }

  protected clearError(field: string): void {
    if (!this.fieldErrors()[field]) return;
    const errors = { ...this.fieldErrors() };
    delete errors[field];
    this.fieldErrors.set(errors);
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const errors = this.validateFormOnSubmit();
    this.fieldErrors.set(errors);
    if (Object.keys(errors).length > 0) return;

    const form = this.formData();
    this.submitted.emit({
      id: this.model()?.id_collaborator ?? 0,
      data: {
        rut: form.rut.trim(),
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim(),
        maternal_last_name: form.maternalLastName.trim() || null,
        union_status_id: form.unionStatusId,
        position_id: form.positionId || null,
        work_place_ids: form.workPlaceIds,
      },
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }

  //-- METHODS --------------------------------------------------------------
  private updateField<K extends keyof CollaboratorFormValue>(field: K, value: CollaboratorFormValue[K]): void {
    this.formData.update((form) => ({ ...form, [field]: value }));
  }

  private setError(field: string, message: string): void {
    this.fieldErrors.update((errors) => ({ ...errors, [field]: message }));
  }

  private validateFormOnSubmit(): Record<string, string> {
    const errors: Record<string, string> = {};
    const form = this.formData();
    const rut = form.rut.trim();

    if (!rut) errors['rut'] = 'El RUT es obligatorio';
    else if (!/^[0-9]{1,8}-[0-9K]$/.test(rut)) errors['rut'] = 'El RUT debe tener el formato 12345678-9';
    else if (!isValidRut(rut)) errors['rut'] = 'El RUT no es válido';

    if (!form.firstName.trim()) errors['firstName'] = 'El nombre es obligatorio';
    if (!form.lastName.trim()) errors['lastName'] = 'El apellido es obligatorio';
    if (!form.unionStatusId) errors['unionStatus'] = 'Selecciona un estatus sindical';
    if (!form.positionId) errors['position'] = 'Selecciona un cargo';

    return errors;
  }
}
