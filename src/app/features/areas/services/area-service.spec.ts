import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { AreaService } from './area-service';

describe('AreaService', () => {
  let service: AreaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AreaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista áreas con paginación', () => {
    service.getAreas().subscribe();

    const req = http.expectOne(`${environment.apiUrl}/areas?page=1&limit=10`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 1, limit: 10, total: 0, items: [] });
  });

  it('busca áreas por nombre', () => {
    service.getAreas(2, 25, 'senda').subscribe();

    const req = http.expectOne(`${environment.apiUrl}/areas?page=2&limit=25&search=senda`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 2, limit: 25, total: 0, items: [] });
  });

  it('crea un área', () => {
    service.createArea({ name: 'PROGRAMA SENDA' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/areas`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'PROGRAMA SENDA' });
    req.flush({ id_area: 1 });
  });

  it('actualiza un área', () => {
    service.updateArea(1, { name: 'PROGRAMA SENDA' }).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/areas/1`);
    expect(req.request.method).toBe('PUT');
    req.flush({ id_area: 1 });
  });

  it('activa o desactiva un área', () => {
    service.setAreaEnabled(1, false).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/areas/1/enabled`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ is_enabled: false });
    req.flush({ id_area: 1 });
  });

  it('elimina un área', () => {
    service.deleteArea(1).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/areas/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
