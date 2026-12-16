import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { SessionService } from '@core/services/session-service';
import { AuthService } from '@features/auth/services/auth-service';
import { GoogleIdentityService, GooglePopupClosedError } from '@features/auth/services/google-identity-service';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let google: { getAccessToken: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    google = { getAccessToken: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideRouter([]),
        { provide: GoogleIdentityService, useValue: google },
        { provide: AuthService, useValue: { loginGoogle: vi.fn(() => of({})) } },
        { provide: SessionService, useValue: { setUser: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('ignora el cierre intencional del popup de Google', async () => {
    google.getAccessToken.mockRejectedValue(new GooglePopupClosedError());

    await (component as any).loginGoogle();

    expect((component as any).errorMessage()).toBeNull();
    expect((component as any).loading()).toBe(false);
  });

  it('muestra el mensaje de un fallo real', async () => {
    const message = 'No se pudo abrir la ventana de Google. Revisa el bloqueador de popups.';
    google.getAccessToken.mockRejectedValue(new Error(message));

    await (component as any).loginGoogle();

    expect((component as any).errorMessage()).toBe(message);
    expect((component as any).loading()).toBe(false);
  });
});
