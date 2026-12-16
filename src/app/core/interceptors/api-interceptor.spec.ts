import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { apiInterceptor } from './api-interceptor';

describe('apiInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    document.cookie = 'ymca_csrf=; Max-Age=0';
  });

  it('envía cookies y CSRF en métodos mutantes', () => {
    document.cookie = 'ymca_csrf=token-123';
    client.post(`${environment.apiUrl}/users`, {}).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users`);
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.get('X-CSRF-Token')).toBe('token-123');
    req.flush({});
  });

  it('no agrega CSRF en GET', () => {
    document.cookie = 'ymca_csrf=token-123';
    client.get(`${environment.apiUrl}/users`).subscribe();

    const req = http.expectOne(`${environment.apiUrl}/users`);
    expect(req.request.headers.has('X-CSRF-Token')).toBe(false);
    req.flush([]);
  });

  it('no toca requests fuera de la API', () => {
    client.get('https://example.com/data').subscribe();

    const req = http.expectOne('https://example.com/data');
    expect(req.request.withCredentials).toBe(false);
    req.flush({});
  });
});
