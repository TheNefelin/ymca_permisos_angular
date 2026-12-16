import { afterNextRender, inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@core/services/config-service';

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleTokenClient {
  requestAccessToken(): void;
}

interface GoogleOAuth2Api {
  initTokenClient(config: {
    client_id: string;
    scope: string;
    callback: (response: GoogleTokenResponse) => void;
    error_callback?: (error: { type?: string } | null) => void;
  }): GoogleTokenClient;
}

interface GoogleAccounts {
  oauth2: GoogleOAuth2Api;
}

const SDK_URL = 'https://accounts.google.com/gsi/client';
const SCOPE = 'email profile';

/** El usuario cerró el popup: no es un error que deba mostrarse. */
export class GooglePopupClosedError extends Error {
  constructor() {
    super('popup_closed');
    this.name = 'GooglePopupClosedError';
  }
}

@Injectable({ providedIn: 'root' })
export class GoogleIdentityService {
  private readonly configService = inject(ConfigService);
  private scriptPromise: Promise<void> | null = null;
  private clientIdPromise: Promise<string> | null = null;

  constructor() {
    // Precarga en el navegador: el popup sale rápido al hacer clic y el navegador no lo bloquea.
    afterNextRender(() => this.preload());
  }

  /** Abre el popup de Google y devuelve el access_token. */
  async getAccessToken(): Promise<string> {
    const [clientId] = await Promise.all([this.getClientId(), this.ensureSdkLoaded()]);

    return new Promise<string>((resolve, reject) => {
      const oauth2 = this.readGoogle()?.accounts?.oauth2;
      if (!oauth2?.initTokenClient) {
        reject(new Error('Google OAuth2 no disponible'));
        return;
      }

      const client = oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        callback: (response) => {
          if (response.access_token) resolve(response.access_token);
          else reject(new Error(response.error || 'No se recibió access_token'));
        },
        // GIS entrega { type: 'popup_closed' | 'popup_failed_to_open' | ... }, no un Error.
        error_callback: (error) => {
          const type = error?.type ?? 'unknown';
          if (type === 'popup_closed') {
            reject(new GooglePopupClosedError());
          } else if (type === 'popup_failed_to_open') {
            reject(new Error('No se pudo abrir la ventana de Google. Revisa el bloqueador de popups.'));
          } else {
            reject(new Error('No se pudo iniciar sesión con Google'));
          }
        },
      });
      client.requestAccessToken();
    });
  }

  private preload(): void {
    void Promise.all([this.getClientId(), this.ensureSdkLoaded()]).catch(() => undefined);
  }

  private getClientId(): Promise<string> {
    this.clientIdPromise ??= firstValueFrom(this.configService.getConfig())
      .then((config) => {
        if (!config.google_client_id) throw new Error('GOOGLE_CLIENT_ID no está configurado en el servidor');
        return config.google_client_id;
      })
      .catch((error) => {
        this.clientIdPromise = null;
        throw error;
      });
    return this.clientIdPromise;
  }

  private ensureSdkLoaded(): Promise<void> {
    this.scriptPromise ??= this.loadScript().catch((error) => {
      this.scriptPromise = null;
      throw error;
    });
    return this.scriptPromise;
  }

  private loadScript(): Promise<void> {
    if (this.readGoogle()?.accounts?.oauth2) return Promise.resolve();

    return new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SDK_URL;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (this.readGoogle()?.accounts?.oauth2) {
          resolve();
        } else {
          script.remove();
          reject(new Error('GIS se cargó pero no inicializó window.google'));
        }
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('No se pudo cargar Google Identity Services (red o CSP)'));
      };
      document.head.appendChild(script);
    });
  }

  private readGoogle(): { accounts?: GoogleAccounts } | undefined {
    return (window as unknown as { google?: { accounts?: GoogleAccounts } }).google;
  }
}
