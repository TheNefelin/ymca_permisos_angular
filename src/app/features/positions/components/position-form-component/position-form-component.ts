import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Position, PositionRequest } from '@features/positions/models/position-models';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [FormsModule, ButtonComponent, MessageErrorComponent],
  selector: 'app-position-form-component',
  templateUrl: './position-form-component.html',
})
export class PositionFormComponent {
  //-- INPUTS / OUTPUTS -------------------------------------------------------
  readonly model = input<Position | null>(null);
  readonly isSaving = input<boolean>(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<{ id: number; data: PositionRequest }>();
  readonly closed = output<void>();

  //-- STATES ---------------------------------------------------------------
  protected readonly name = linkedSignal(() => this.model()?.name ?? '');
  protected readonly fieldErrors = signal<Record<string, string>>({});

  //-- HANDLERS --------------------------------------------------------------
  protected onNameChange(value: string): void {
    this.name.set(value);
    if (this.fieldErrors()['name']) {
      const errors = { ...this.fieldErrors() };
      delete errors['name'];
      this.fieldErrors.set(errors);
    }
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const name = this.name().trim();
    if (!name) {
      this.fieldErrors.set({ name: 'El nombre del cargo es obligatorio' });
      return;
    }
    this.fieldErrors.set({});

    this.submitted.emit({
      id: this.model()?.id_position ?? 0,
      data: { name },
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }
}
