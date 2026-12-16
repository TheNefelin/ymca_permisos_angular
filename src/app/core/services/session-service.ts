import { inject, Injectable } from '@angular/core';
import { catchError, finalize, Observable, of, shareReplay, tap } from 'rxjs';
import { Me } from '@shared/models/auth-profile';
import { AuthService } from '@features/auth/services/auth-service';
import { SessionStore } from '@core/services/session-store';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly authService = inject(AuthService);
  private readonly store = inject(SessionStore);

  // Request en vuelo compartido: varios guards corren en paralelo y no deben duplicar el GET.
  private _inflight: Observable<Me | null> | null = null;

  readonly user = this.store.user;
  readonly hasSession = this.store.hasSession;

  /** Devuelve el usuario de la sesión; consulta al servidor solo la primera vez
   * (o si `force` es true, p. ej. tras el login). Delega el HTTP a AuthService. */
  loadUser(force = false): Observable<Me | null> {
    const current = this.store.current();
    if (current !== undefined && !force) return of(this.store.user());

    if (!this._inflight) {
      this._inflight = this.authService.me().pipe(
        catchError(() => of(null)),
        tap((user) => this.store.setUser(user)),
        finalize(() => (this._inflight = null)),
        shareReplay(1),
      );
    }
    return this._inflight;
  }

  setUser(user: Me | null): void {
    this.store.setUser(user);
  }

  clear(): void {
    this.store.clear();
  }
}
