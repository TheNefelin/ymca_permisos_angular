import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { CollaboratorService } from './collaborator-service';

describe('CollaboratorService', () => {
  let service: CollaboratorService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CollaboratorService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('construye la URL de listado', () => {
    expect(service.getAllUrl(2, 25)).toBe(`${environment.apiUrl}/collaborators?page=2&limit=25`);
  });

  it('lista con paginación por defecto', () => {
    service.getAll().subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators?page=1&limit=100`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 1, limit: 100, total: 0, items: [] });
  });

  it('lista con la paginación indicada', () => {
    service.getAll(3, 10).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators?page=3&limit=10`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 3, limit: 10, total: 0, items: [] });
  });

  it('lista con search codificado', () => {
    service.getAll(1, 10, 'juan perez').subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators?page=1&limit=10&search=juan%20perez`);
    expect(req.request.method).toBe('GET');
    req.flush({ page: 1, limit: 10, total: 0, items: [] });
  });

  it('obtiene un colaborador por id', () => {
    service.getById(1).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators/1`);
    expect(req.request.method).toBe('GET');
    req.flush({ id_collaborator: 1 });
  });

  it('obtiene el catálogo de estatus sindical', () => {
    service.getUnionStatuses().subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators/union-statuses`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id_union_status: 1, name: 'No sindicalizado', days: 5 }]);
  });

  it('crea un colaborador', () => {
    const data = {
      rut: '22222222-2',
      first_name: 'Luis',
      last_name: 'Gómez',
      maternal_last_name: null,
      union_status_id: 1,
      position_id: null,
      work_place_ids: [1],
    };
    service.create(data).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(data);
    req.flush({ id_collaborator: 1 });
  });

  it('actualiza un colaborador', () => {
    const data = {
      rut: '22222222-2',
      first_name: 'Luis',
      last_name: 'Gómez',
      maternal_last_name: null,
      union_status_id: 2,
      position_id: null,
      work_place_ids: [],
    };
    service.update(1, data).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(data);
    req.flush({ id_collaborator: 1 });
  });

  it('elimina un colaborador', () => {
    service.delete(1).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/collaborators/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
