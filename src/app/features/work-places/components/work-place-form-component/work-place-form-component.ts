import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Area } from '@features/areas/models/area-models';
import { WorkPlace, WorkPlaceRequest } from '@features/work-places/models/work-place-models';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { SelectSearchComponent } from '@shared/components/select-search-component/select-search-component';
import { SelectItemModel } from '@shared/models/select-item-model';

interface WorkPlaceFormValue {
  areaId: number;
  name: string;
  code: string;
  address: string;
}

const EMPTY_FORM: WorkPlaceFormValue = {
  areaId: 0,
  name: '',
  code: '',
  address: '',
};

@Component({
  imports: [FormsModule, ButtonComponent, MessageErrorComponent, SelectSearchComponent],
  selector: 'app-work-place-form-component',
  templateUrl: './work-place-form-component.html',
})
export class WorkPlaceFormComponent {
  //-- INPUTS / OUTPUTS -------------------------------------------------------
  readonly model = input<WorkPlace | null>(null);
  readonly areas = input<Area[]>([]);
  readonly isSaving = input<boolean>(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<{ id: number; data: WorkPlaceRequest }>();
  readonly closed = output<void>();

  //-- STATES ---------------------------------------------------------------
  protected readonly formData = linkedSignal<WorkPlace | null, WorkPlaceFormValue>({
    source: this.model,
    computation: (item) => item
      ? {
          areaId: item.area.id_area,
          name: item.name,
          code: item.code ?? '',
          address: item.address,
        }
      : { ...EMPTY_FORM },
  });
  protected readonly fieldErrors = signal<Record<string, string>>({});

  protected readonly areaItems = computed<SelectItemModel[]>(() =>
    this.areas().map((area) => ({ id: area.id_area, label: area.name })),
  );

  //-- HANDLERS --------------------------------------------------------------
  protected onFieldChange(field: keyof WorkPlaceFormValue, value: string | number): void {
    this.formData.update((form) => ({ ...form, [field]: value }));
    this.clearError(field);
  }

  protected onAreaSelect(item: SelectItemModel | null): void {
    this.onFieldChange('areaId', item?.id ?? 0);
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const errors = this.validateFormOnSubmit();
    this.fieldErrors.set(errors);
    if (Object.keys(errors).length > 0) return;

    const form = this.formData();
    this.submitted.emit({
      id: this.model()?.id_work_place ?? 0,
      data: {
        area_id: form.areaId,
        name: form.name.trim(),
        code: form.code.trim() || null,
        address: form.address.trim(),
      },
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }

  //-- METHODS --------------------------------------------------------------
  private clearError(field: string): void {
    if (!this.fieldErrors()[field]) return;
    const errors = { ...this.fieldErrors() };
    delete errors[field];
    this.fieldErrors.set(errors);
  }

  private validateFormOnSubmit(): Record<string, string> {
    const errors: Record<string, string> = {};
    const form = this.formData();

    if (!form.areaId) errors['areaId'] = 'Selecciona un área';
    if (!form.name.trim()) errors['name'] = 'El nombre es obligatorio';
    else if (form.name.trim().length > 100) errors['name'] = 'El nombre no puede superar los 100 caracteres';
    if (form.code.trim().length > 50) errors['code'] = 'El código no puede superar los 50 caracteres';
    if (!form.address.trim()) errors['address'] = 'La dirección es obligatoria';
    else if (form.address.trim().length > 255) errors['address'] = 'La dirección no puede superar los 255 caracteres';

    return errors;
  }
}
