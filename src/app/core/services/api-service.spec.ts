import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { ApiService } from './api-service';

describe('ApiService', () => {
  let service: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('construye la URL sobre la base de la API', () => {
    expect(service.url('user-roles')).toBe(`${environment.apiUrl}/user-roles`);
  });

  it('envía GET', () => {
    let result: unknown;
    service.get('user-roles').subscribe((response) => (result = response));

    const req = http.expectOne(`${environment.apiUrl}/user-roles`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id_user_role: 1 }]);

    expect(result).toEqual([{ id_user_role: 1 }]);
  });

  it('envía POST con body', () => {
    service.post('user-roles', { name: 'Gerente' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Gerente' });
    req.flush({ id_user_role: 5, name: 'Gerente' });
  });

  it('envía PUT con body', () => {
    service.put('user-roles/5', { name: 'Gerente General' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles/5`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'Gerente General' });
    req.flush({ id_user_role: 5, name: 'Gerente General' });
  });

  it('envía PATCH con body', () => {
    service.patch('user-roles/5/enabled', { is_enabled: false }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles/5/enabled`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ is_enabled: false });
    req.flush({ id_user_role: 5, is_enabled: false });
  });

  it('envía DELETE', () => {
    service.delete('user-roles/5').subscribe();

    const req = http.expectOne(`${environment.apiUrl}/user-roles/5`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
