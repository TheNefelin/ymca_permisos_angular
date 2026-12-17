import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-input-limit-component',
  templateUrl: './input-limit-component.html',
})
export class InputLimitComponent {
  readonly limit = input<number | null>(10);
  readonly min = input<number>(1);
  readonly max = input<number>(100);

  /** Emite el límite saneado (solo dígitos, dentro de min..max) o `null` si está vacío. */
  readonly limitChange = output<number | null>();

  protected onLimitInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/\D/g, '');

    if (sanitized === '') {
      input.value = '';
      this.limitChange.emit(null);
      return;
    }

    const value = Math.min(this.max(), Math.max(this.min(), Number(sanitized)));
    input.value = String(value);
    this.limitChange.emit(value);
  }
}
