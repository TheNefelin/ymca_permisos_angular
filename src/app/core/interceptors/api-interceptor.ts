import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '@environments/environment';

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Requests a la API: cookies habilitadas (sesión HttpOnly) y CSRF por
 * doble envío en métodos mutantes cuando ya existe la cookie ymca_csrf.
 */
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);

  let request = req.clone({ withCredentials: true });
  const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
  const csrfToken = getCookie('ymca_csrf');
  if (isMutating && csrfToken) {
    request = request.clone({ setHeaders: { 'X-CSRF-Token': csrfToken } });
  }
  return next(request);
};
