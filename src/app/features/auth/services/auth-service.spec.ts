import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { Me } from '@shared/models/auth-profile';
import { AuthService } from './auth-service';

const user: Me = {
  id_user: 1,
  email: 'admin@test.com',
  picture_url: null,
  user_role: { id_user_role: 1, name: 'Administrador/a' },
};

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loginGoogle envía el access token', () => {
    let result: Me | undefined;
    service.loginGoogle('token-123').subscribe((response) => (result = response));

    const req = http.expectOne(`${environment.apiUrl}/auth/google`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ access_token: 'token-123' });
    req.flush(user);

    expect(result).toEqual(user);
  });

  it('me consulta la sesión actual', () => {
    service.me().subscribe();

    const req = http.expectOne(`${environment.apiUrl}/auth/me`);
    expect(req.request.method).toBe('GET');
    req.flush(user);
  });

  it('logout cierra la sesión', () => {
    service.logout().subscribe();

    const req = http.expectOne(`${environment.apiUrl}/auth/logout`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
