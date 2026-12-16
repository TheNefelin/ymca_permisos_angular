import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserRole, UserRoleRequest } from '@features/user-roles/models/user-role-models';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [FormsModule, ButtonComponent, MessageErrorComponent],
  selector: 'app-user-role-form-component',
  templateUrl: './user-role-form-component.html',
})
export class UserRoleFormComponent {
  //-- INPUTS / OUTPUTS -------------------------------------------------------
  readonly model = input<UserRole | null>(null);
  readonly isSaving = input<boolean>(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<{ id: number; data: UserRoleRequest }>();
  readonly closed = output<void>();

  //-- STATES ---------------------------------------------------------------
  protected readonly name = linkedSignal(() => this.model()?.name ?? '');
  protected readonly fieldErrors = signal<Record<string, string>>({});

  //-- HANDLERS --------------------------------------------------------------
  protected onNameChange(value: string): void {
    this.name.set(value);
    this.clearError('name');
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const errors = this.validateFormOnSubmit();
    this.fieldErrors.set(errors);
    if (Object.keys(errors).length > 0) return;

    this.submitted.emit({ id: this.model()?.id_user_role ?? 0, data: { name: this.name().trim() } });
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

    if (!name) errors['name'] = 'El nombre del rol es obligatorio';
    else if (name.length > 50) errors['name'] = 'El nombre del rol no puede superar los 50 caracteres';

    return errors;
  }
}
