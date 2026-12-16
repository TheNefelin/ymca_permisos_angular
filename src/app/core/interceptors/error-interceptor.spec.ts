import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '@environments/environment';
import { LoggerService } from '@core/services/logger-service';
import { SessionStore } from '@core/services/session-store';
import { ToastService } from '@core/services/toast-service';
import { Me } from '@shared/models/auth-profile';
import { errorInterceptor } from './error-interceptor';

const user: Me = {
  id_user: 1,
  email: 'admin@test.com',
  picture_url: null,
  user_role: { id_user_role: 1, name: 'Administrador/a' },
};

describe('errorInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let store: SessionStore;
  let toast: ToastService;
  let router: Router;
  let logger: LoggerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(SessionStore);
    toast = TestBed.inject(ToastService);
    router = TestBed.inject(Router);
    logger = TestBed.inject(LoggerService);

    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    vi.spyOn(logger, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => http.verify());

  it('un 401 de sesión limpia el usuario, avisa y vuelve al login', () => {
    store.setUser(user);
    client.get(`${environment.apiUrl}/users`).subscribe({ error: () => undefined });

    const req = http.expectOne(`${environment.apiUrl}/users`);
    req.flush({ detail: 'Sesión inválida o expirada' }, { status: 401, statusText: 'Unauthorized' });

    expect(store.user()).toBeNull();
    expect(toast.toasts().map((item) => item.message)).toContain('Tu sesión expiró. Inicia sesión de nuevo.');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
  });

  it('un 401 del login no cierra la sesión', () => {
    client.post(`${environment.apiUrl}/auth/google`, {}).subscribe({ error: () => undefined });

    const req = http.expectOne(`${environment.apiUrl}/auth/google`);
    req.flush({ detail: 'El correo no está registrado' }, { status: 401, statusText: 'Unauthorized' });

    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('muestra un toast de error en 403', () => {
    client.get(`${environment.apiUrl}/users`).subscribe({ error: () => undefined });

    const req = http.expectOne(`${environment.apiUrl}/users`);
    req.flush({ detail: 'Acceso denegado' }, { status: 403, statusText: 'Forbidden' });

    expect(toast.toasts().map((item) => item.message)).toContain('No tienes permisos para esta acción.');
    expect(logger.error).toHaveBeenCalled();
  });

  it('muestra un toast de error en 500', () => {
    client.get(`${environment.apiUrl}/users`).subscribe({ error: () => undefined });

    const req = http.expectOne(`${environment.apiUrl}/users`);
    req.flush({ detail: 'Error interno' }, { status: 500, statusText: 'Server Error' });

    expect(toast.toasts().map((item) => item.message)).toContain('Error interno del servidor.');
  });

  it('no muestra toast global en 400 (lo maneja la página)', () => {
    client.put(`${environment.apiUrl}/user-roles/1`, {}).subscribe({ error: () => undefined });

    const req = http.expectOne(`${environment.apiUrl}/user-roles/1`);
    req.flush({ detail: 'El rol Administrador/a no se puede renombrar' }, { status: 400, statusText: 'Bad Request' });

    expect(toast.toasts()).toHaveLength(0);
    expect(logger.error).toHaveBeenCalled();
  });
});
