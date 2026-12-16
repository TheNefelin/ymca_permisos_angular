import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { WorkPlaceService } from './work-place-service';

describe('WorkPlaceService', () => {
  let service: WorkPlaceService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WorkPlaceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista lugares de trabajo con paginación', () => {
    service.getWorkPlaces().subscribe();

    const req = http.expectOne(`${environment.apiUrl}/work-places?page=1&limit=10`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 1, limit: 10, total: 0, items: [] });
  });

  it('lista con búsqueda codificada y filtro de área', () => {
    service.getWorkPlaces(2, 25, 'viña del mar', 3).subscribe();

    const req = http.expectOne(
      `${environment.apiUrl}/work-places?page=2&limit=25&search=vi%C3%B1a%20del%20mar&area_id=3`,
    );
    expect(req.request.method).toBe('GET');
    req.flush({ page: 2, limit: 25, total: 0, items: [] });
  });

  it('crea un lugar de trabajo', () => {
    const data = { area_id: 1, name: 'PAI RUKANTU', code: 'JUC5245000676', address: '5 ORIENTE 265' };
    service.createWorkPlace(data).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/work-places`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(data);
    req.flush({ id_work_place: 1 });
  });

  it('actualiza un lugar de trabajo', () => {
    const data = { area_id: 2, name: 'PAI RUKANTU', code: null, address: '5 ORIENTE 265' };
    service.updateWorkPlace(1, data).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/work-places/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(data);
    req.flush({ id_work_place: 1 });
  });

  it('activa o desactiva un lugar de trabajo', () => {
    service.setWorkPlaceEnabled(1, false).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/work-places/1/enabled`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ is_enabled: false });
    req.flush({ id_work_place: 1 });
  });

  it('elimina un lugar de trabajo', () => {
    service.deleteWorkPlace(1).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/work-places/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

});
