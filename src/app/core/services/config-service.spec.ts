import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '@environments/environment';
import { ConfigService } from './config-service';

describe('ConfigService', () => {
  let service: ConfigService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ConfigService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('obtiene la configuración pública', () => {
    let result: unknown;
    service.getConfig().subscribe((config) => (result = config));

    const req = http.expectOne(`${environment.apiUrl}/config`);
    expect(req.request.method).toBe('GET');
    req.flush({ google_client_id: 'client-id' });

    expect(result).toEqual({ google_client_id: 'client-id' });
  });
});
