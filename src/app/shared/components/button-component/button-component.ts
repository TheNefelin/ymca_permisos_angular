import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-button-component',
  templateUrl: './button-component.html',
})
export class ButtonComponent {
  readonly icon = input<'create' | 'edit' | 'delete' | 'clear' | 'cancel' | 'refresh' | 'search' | 'save' | 'goto' | 'enable' | 'disable' | 'print' | 'download' | null>(null);
  readonly textBtn = input<string>('')
  readonly disabled = input<boolean>(false);
  protected readonly clicked = output<void>();

  protected btnClick(event: Event) {
    event.preventDefault();
    this.clicked.emit()
  }
}
