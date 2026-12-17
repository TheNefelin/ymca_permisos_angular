import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { User } from '@features/users/models/user-models';
import { UserService } from './user-service';

const user: User = {
  id_user: 1,
  email: 'admin@test.com',
  is_enabled: true,
  user_role: {
    id_user_role: 1,
    name: 'Administrador/a',
    is_enabled: true,
    created_at: '2026-01-01T00:00:00',
    updated_at: '2026-01-01T00:00:00',
  },
  collaborator: null,
  has_google_identity: false,
  created_at: '2026-01-01T00:00:00',
  updated_at: '2026-01-01T00:00:00',
};

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista sin enviar search vacío', () => {
    service.getAll({ page: 1, limit: 10, search: '' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users?page=1&limit=10`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 1, limit: 10, total: 0, items: [] });
  });

  it('lista con search codificado', () => {
    service.getAll({ page: 2, limit: 5, search: 'admin test' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users?page=2&limit=5&search=admin%20test`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 2, limit: 5, total: 0, items: [] });
  });

  it('obtiene un usuario por id', () => {
    service.getById(1).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users/1`);
    expect(req.request.method).toBe('GET');
    req.flush(user);
  });

  it('actualiza un usuario', () => {
    service.update(1, { email: 'nuevo@test.com', user_role_id: 2 }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ email: 'nuevo@test.com', user_role_id: 2 });
    req.flush({ ...user, email: 'nuevo@test.com' });
  });

  it('crea un usuario', () => {
    service.create({ email: 'nuevo@test.com', user_role_id: 2, collaborator_id: 3 }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'nuevo@test.com', user_role_id: 2, collaborator_id: 3 });
    req.flush({ ...user, email: 'nuevo@test.com' });
  });

  it('activa o desactiva un usuario', () => {
    service.setEnabled(1, false).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users/1/enabled`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ is_enabled: false });
    req.flush({ ...user, is_enabled: false });
  });

  it('elimina un usuario', () => {
    service.delete(1).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
