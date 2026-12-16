import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { UserRole } from '@features/user-roles/models/user-role-models';
import { UserRoleService } from './user-role-service';

const role: UserRole = {
  id_user_role: 2,
  name: 'Director/a',
  is_enabled: true,
  created_at: '2026-01-01T00:00:00',
  updated_at: '2026-01-01T00:00:00',
};

describe('UserRoleService', () => {
  let service: UserRoleService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserRoleService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista sin enviar search vacío', () => {
    service.getAll({ page: 1, limit: 10, search: '' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles?page=1&limit=10`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 1, limit: 10, total: 0, items: [] });
  });

  it('lista con search codificado', () => {
    service.getAll({ page: 2, limit: 5, search: 'director general' }).subscribe();

    const req = http.expectOne(
      `${environment.apiUrl}/user-roles?page=2&limit=5&search=director%20general`,
    );
    expect(req.request.method).toBe('GET');
    req.flush({ page: 2, limit: 5, total: 0, items: [] });
  });

  it('obtiene un rol por id', () => {
    service.getById(2).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles/2`);
    expect(req.request.method).toBe('GET');
    req.flush(role);
  });

  it('crea un rol', () => {
    service.create({ name: 'Gerente' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Gerente' });
    req.flush({ ...role, name: 'Gerente' });
  });

  it('actualiza un rol', () => {
    service.update(2, { name: 'Director Ejecutivo' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles/2`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'Director Ejecutivo' });
    req.flush({ ...role, name: 'Director Ejecutivo' });
  });

  it('activa o desactiva un rol', () => {
    service.setEnabled(2, false).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles/2/enabled`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ is_enabled: false });
    req.flush({ ...role, is_enabled: false });
  });

  it('elimina un rol', () => {
    service.delete(2).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles/2`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
