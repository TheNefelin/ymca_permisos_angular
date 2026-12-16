import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { SessionService } from '@core/services/session-service';

/**
 * Guard asíncrono: con cookie HttpOnly el cliente no puede saber de forma
 * síncrona si hay sesión, así que se pregunta a /auth/me (vía SessionService).
 */
export const authGuard: CanActivateFn = () => {
  const sessionService = inject(SessionService);
  const router = inject(Router);

  if (sessionService.hasSession()) return true;

  return sessionService
    .loadUser()
    .pipe(map((user) => (user !== null ? true : router.createUrlTree(['/']))));
};
