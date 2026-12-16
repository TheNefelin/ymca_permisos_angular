import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from '@shared/components/toast-component/toast-component';
import { ModalConfirmComponent } from '@shared/components/modal-confirm-component/modal-confirm-component';

@Component({
  imports: [RouterOutlet, ToastComponent, ModalConfirmComponent],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('YMCA');
}
