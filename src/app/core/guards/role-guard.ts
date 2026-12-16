import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { SessionService } from '@core/services/session-service';

/**
 * Guard de rol: lee los roles permitidos de `route.data['roles']`.
 * No depende de otro guard (los guards del array corren en concurrencia):
 * usa SessionService, que cachea y deduplica la consulta de /auth/me.
 */
export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const sessionService = inject(SessionService);
  const router = inject(Router);
  const allowed = (route.data?.['roles'] as string[] | undefined) ?? [];

  if (allowed.length === 0) return true;

  return sessionService.loadUser().pipe(
    map((user) => {
      const role = user?.user_role.name;
      return role !== undefined && allowed.includes(role)
        ? true
        : router.createUrlTree(['/']);
    }),
  );
};
