import { Component, input, output } from '@angular/core';

let nextRadioGroup = 0;

/** Grupo de dos radios para un valor booleano (verdadero / falso). */
@Component({
  selector: 'app-radio-boolean-component',
  templateUrl: './radio-boolean-component.html',
})
export class RadioBooleanComponent {
  readonly value = input<boolean>(false);
  readonly trueLabel = input<string>('Sí');
  readonly falseLabel = input<string>('No');
  readonly disabled = input<boolean>(false);
  readonly valueChange = output<boolean>();

  /** Nombre único por instancia para agrupar los radios. */
  protected readonly groupName = `radio-boolean-${nextRadioGroup++}`;
}
