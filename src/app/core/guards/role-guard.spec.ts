import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, UrlTree } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { SessionService } from '@core/services/session-service';
import { Me } from '@shared/models/auth-profile';
import { roleGuard } from './role-guard';

const user: Me = {
  id_user: 1,
  email: 'admin@test.com',
  picture_url: null,
  user_role: { id_user_role: 1, name: 'Administrador/a' },
};

describe('roleGuard', () => {
  let session: { loadUser: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(() => {
    session = { loadUser: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SessionService, useValue: session },
      ],
    });
    router = TestBed.inject(Router);
  });

  const run = (roles?: string[]) => {
    const route = { data: { roles } } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => roleGuard(route, {} as any));
  };

  it('permite si no hay roles configurados', () => {
    expect(run()).toBe(true);
  });

  it('permite si el rol del usuario está en la lista', async () => {
    session.loadUser.mockReturnValue(of(user));

    const result = await firstValueFrom(run(['Administrador/a']) as any);
    expect(result).toBe(true);
  });

  it('redirige si el rol no está permitido', async () => {
    session.loadUser.mockReturnValue(of(user));

    const result = await firstValueFrom(run(['Colaborador/a']) as any);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });

  it('redirige si no hay usuario', async () => {
    session.loadUser.mockReturnValue(of(null));

    const result = await firstValueFrom(run(['Administrador/a']) as any);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });
});
