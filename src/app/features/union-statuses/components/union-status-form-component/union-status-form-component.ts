import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UnionStatus, UnionStatusRequest } from '@features/union-statuses/models/union-status-models';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [FormsModule, ButtonComponent, MessageErrorComponent],
  selector: 'app-union-status-form-component',
  templateUrl: './union-status-form-component.html',
})
export class UnionStatusFormComponent {
  //-- INPUTS / OUTPUTS -------------------------------------------------------
  readonly model = input<UnionStatus | null>(null);
  readonly isSaving = input<boolean>(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<{ id: number; data: UnionStatusRequest }>();
  readonly closed = output<void>();

  //-- STATES ---------------------------------------------------------------
  protected readonly name = linkedSignal(() => this.model()?.name ?? '');
  protected readonly days = linkedSignal(() => this.model()?.days ?? 5);
  protected readonly fieldErrors = signal<Record<string, string>>({});

  //-- HANDLERS --------------------------------------------------------------
  protected onNameChange(value: string): void {
    this.name.set(value);
    this.clearError('name');
  }

  protected onDaysChange(value: number): void {
    this.days.set(Number(value));
    this.clearError('days');
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const errors = this.validateFormOnSubmit();
    this.fieldErrors.set(errors);
    if (Object.keys(errors).length > 0) return;

    this.submitted.emit({
      id: this.model()?.id_union_status ?? 0,
      data: { name: this.name().trim(), days: this.days() },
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
    const name = this.name().trim();
    const days = this.days();

    if (!name) errors['name'] = 'El nombre del estatus sindical es obligatorio';
    else if (name.length > 30) errors['name'] = 'El nombre no puede superar los 30 caracteres';
    if (!Number.isInteger(days) || days < 0 || days > 366) {
      errors['days'] = 'Los días deben ser un entero entre 0 y 366';
    }

    return errors;
  }
}
