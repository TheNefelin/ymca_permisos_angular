import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { LoggerService } from '@core/services/logger-service';
import { SessionStore } from '@core/services/session-store';
import { ToastService } from '@core/services/toast-service';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';

/** El login fallido y el logout no deben cerrar sesión ni redirigir. */
function closesSession(url: string): boolean {
  return !url.includes(`/${API_ENDPOINTS.AUTH}/google`) && !url.includes(`/${API_ENDPOINTS.AUTH}/logout`);
}

/**
 * Errores HTTP:
 * - 401 de sesión → limpia el estado y vuelve al login.
 * - 403 / red / 5xx → aviso global.
 * - 4xx de dominio → se relanzan para que la página los muestre junto al formulario.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);
  const sessionStore = inject(SessionStore);
  const toastService = inject(ToastService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        logger.error('ErrorInterceptor', `${req.method} ${req.url}`, error);
        return throwError(() => error);
      }

      if (error.status === 401 && closesSession(req.url)) {
        if (sessionStore.hasSession()) {
          toastService.show('Tu sesión expiró. Inicia sesión de nuevo.', 'info');
        }
        sessionStore.clear();
        void router.navigateByUrl('/');
        return throwError(() => error);
      }

      if (error.status === 401) {
        return throwError(() => error);
      }

      logger.error('ErrorInterceptor', `${req.method} ${req.url}`, error);

      if (error.status === 403) {
        toastService.show('No tienes permisos para esta acción.', 'error');
      } else if (error.status === 0) {
        toastService.show('No se pudo conectar con el servidor.', 'error');
      } else if (error.status >= 500) {
        toastService.show('Error interno del servidor.', 'error');
      }

      return throwError(() => error);
    }),
  );
};
