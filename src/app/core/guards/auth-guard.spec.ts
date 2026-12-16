import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { SessionService } from '@core/services/session-service';
import { Me } from '@shared/models/auth-profile';
import { authGuard } from './auth-guard';

const user: Me = {
  id_user: 1,
  email: 'admin@test.com',
  picture_url: null,
  user_role: { id_user_role: 1, name: 'Administrador/a' },
};

describe('authGuard', () => {
  let session: { hasSession: ReturnType<typeof vi.fn>; loadUser: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(() => {
    session = { hasSession: vi.fn(), loadUser: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: session },
      ],
    });
    router = TestBed.inject(Router);
  });

  const run = () => TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

  it('permite si ya hay sesión', () => {
    session.hasSession.mockReturnValue(true);
    expect(run()).toBe(true);
  });

  it('permite si /auth/me devuelve un usuario', async () => {
    session.hasSession.mockReturnValue(false);
    session.loadUser.mockReturnValue(of(user));

    const result = await firstValueFrom(run() as any);
    expect(result).toBe(true);
  });

  it('redirige al login si no hay usuario', async () => {
    session.hasSession.mockReturnValue(false);
    session.loadUser.mockReturnValue(of(null));

    const result = await firstValueFrom(run() as any);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });
});
