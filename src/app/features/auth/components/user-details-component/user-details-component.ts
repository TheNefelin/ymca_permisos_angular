import { Component, computed, input, output, signal } from '@angular/core';
import { Me } from '@shared/models/auth-profile';

@Component({
  imports: [],
  selector: 'app-user-details-component',
  templateUrl: './user-details-component.html',
})
export class UserDetailsComponent {
  readonly userProfile = input.required<Me>();
  readonly logout = output<void>();

  protected readonly imgError = signal(false);

  protected readonly initials = computed(() =>
    this.userProfile().email.slice(0, 2).toUpperCase(),
  );

  // Foto de Google si existe; si no (o si falla la carga), la imagen temporal del proyecto.
  protected readonly pictureUrl = computed(() =>
    this.imgError() ? '/images/user.png' : (this.userProfile().picture_url ?? '/images/user.png'),
  );
}
