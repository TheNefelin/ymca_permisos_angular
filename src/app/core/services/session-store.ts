import { computed, Injectable, signal } from '@angular/core';
import { Me } from '@shared/models/auth-profile';

@Injectable({ providedIn: 'root' })
export class SessionStore {
  // undefined = aún no se consultó; null = consultado, sin sesión; Me = sesión activa.
  private readonly _user = signal<Me | null | undefined>(undefined);

  readonly current = this._user.asReadonly();
  readonly user = computed<Me | null>(() => this._user() ?? null);
  readonly hasSession = computed(() => this.user() !== null);

  setUser(user: Me | null): void {
    this._user.set(user);
  }

  clear(): void {
    this._user.set(null);
  }
}
