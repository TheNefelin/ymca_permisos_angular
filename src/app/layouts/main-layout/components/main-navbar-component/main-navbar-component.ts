import { Component, input, output } from '@angular/core';
import { UserDetailsComponent } from '@features/auth/components/user-details-component/user-details-component';
import { Me } from '@shared/models/auth-profile';

@Component({
  imports: [UserDetailsComponent],
  selector: 'app-main-navbar-component',
  templateUrl: './main-navbar-component.html',
})
export class MainNavbarComponent {
  readonly user = input<Me | null>(null);
  readonly logout = output<void>();
}
