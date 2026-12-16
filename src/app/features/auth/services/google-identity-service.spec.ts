import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ConfigService } from '@core/services/config-service';
import { GoogleIdentityService, GooglePopupClosedError } from './google-identity-service';

describe('GoogleIdentityService', () => {
  let service: GoogleIdentityService;
  let config: { getConfig: ReturnType<typeof vi.fn> };
  let google: { accounts?: { oauth2?: any } };

  beforeEach(() => {
    config = { getConfig: vi.fn(() => of({ google_client_id: 'client-id' })) };
    google = {
      accounts: {
        oauth2: {
          initTokenClient: (options: any) => ({
            requestAccessToken: () => options.callback({ access_token: 'token-123' }),
          }),
        },
      },
    };
    (window as any).google = google;

    TestBed.configureTestingModule({
      providers: [{ provide: ConfigService, useValue: config }],
    });
    service = TestBed.inject(GoogleIdentityService);
  });

  afterEach(() => {
    delete (window as any).google;
  });

  it('resuelve el access token del popup de Google', async () => {
    await expect(service.getAccessToken()).resolves.toBe('token-123');
  });

  it('rechaza cuando Google devuelve error', async () => {
    google.accounts!.oauth2.initTokenClient = (options: any) => ({
      requestAccessToken: () => options.callback({ error: 'access_denied' }),
    });

    await expect(service.getAccessToken()).rejects.toThrow('access_denied');
  });

  it('rechaza cuando el popup falla', async () => {
    google.accounts!.oauth2.initTokenClient = (options: any) => ({
      requestAccessToken: () => options.error_callback({ type: 'popup_closed' }),
    });

    await expect(service.getAccessToken()).rejects.toBeInstanceOf(GooglePopupClosedError);
  });
});
