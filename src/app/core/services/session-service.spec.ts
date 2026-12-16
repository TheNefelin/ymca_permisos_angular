import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { AuthService } from '@features/auth/services/auth-service';
import { Me } from '@shared/models/auth-profile';
import { SessionService } from './session-service';

const user: Me = {
  id_user: 1,
  email: 'admin@test.com',
  picture_url: null,
  user_role: { id_user_role: 1, name: 'Administrador/a' },
};

describe('SessionService', () => {
  let service: SessionService;
  let auth: { me: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    auth = { me: vi.fn(() => of(user)) };
    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: auth }],
    });
    service = TestBed.inject(SessionService);
  });

  it('arranca sin sesión', () => {
    expect(service.user()).toBeNull();
    expect(service.hasSession()).toBe(false);
  });

  it('carga el usuario y lo cachea', () => {
    service.loadUser().subscribe();
    expect(service.user()).toEqual(user);
    expect(service.hasSession()).toBe(true);

    service.loadUser().subscribe();
    expect(auth.me).toHaveBeenCalledTimes(1);
  });

  it('recarga cuando force es true', () => {
    service.loadUser().subscribe();
    service.loadUser(true).subscribe();
    expect(auth.me).toHaveBeenCalledTimes(2);
  });

  it('comparte la request en vuelo entre suscriptores', () => {
    const response = new Subject<Me>();
    auth.me.mockReturnValue(response.asObservable());

    service.loadUser().subscribe();
    service.loadUser().subscribe();

    expect(auth.me).toHaveBeenCalledTimes(1);
    response.next(user);
    response.complete();
  });

  it('cachea null cuando la consulta falla', () => {
    auth.me.mockReturnValue(throwError(() => new Error('401')));

    service.loadUser().subscribe();
    expect(service.user()).toBeNull();

    service.loadUser().subscribe();
    expect(auth.me).toHaveBeenCalledTimes(1);
  });

  it('permite setear y limpiar el usuario', () => {
    service.setUser(user);
    expect(service.user()).toEqual(user);

    service.clear();
    expect(service.user()).toBeNull();
    expect(service.hasSession()).toBe(false);
  });
});
