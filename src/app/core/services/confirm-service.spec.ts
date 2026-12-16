import { TestBed } from '@angular/core/testing';
import { ConfirmService } from './confirm-service';

describe('ConfirmService', () => {
  let service: ConfirmService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConfirmService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('resuelve true al aceptar', async () => {
    const result = service.confirm({ title: 'Eliminar', message: '¿Seguro?' });
    expect(service.dialog()).toEqual({ title: 'Eliminar', message: '¿Seguro?' });

    service.accept();

    await expect(result).resolves.toBe(true);
    expect(service.dialog()).toBeNull();
  });

  it('resuelve false al rechazar', async () => {
    const result = service.confirm({ title: 'Eliminar', message: '¿Seguro?' });

    service.reject();

    await expect(result).resolves.toBe(false);
    expect(service.dialog()).toBeNull();
  });

  it('cancela el diálogo anterior al abrir uno nuevo', async () => {
    const first = service.confirm({ title: 'Uno', message: 'a' });
    const second = service.confirm({ title: 'Dos', message: 'b' });

    await expect(first).resolves.toBe(false);

    service.accept();
    await expect(second).resolves.toBe(true);
  });
});
