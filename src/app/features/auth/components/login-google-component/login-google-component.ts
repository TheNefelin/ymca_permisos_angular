import { Component, input, output } from '@angular/core';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';

@Component({
  imports: [LoadingComponent],
  selector: 'app-login-google-component',
  templateUrl: './login-google-component.html',
})
export class LoginGoogleComponent {
  readonly loading = input<boolean>(false);
  readonly login = output<void>();
}
