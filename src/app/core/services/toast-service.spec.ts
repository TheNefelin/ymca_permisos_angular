import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast-service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => vi.useRealTimers());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('ignora mensajes vacíos', () => {
    service.show(null);
    service.show('');
    expect(service.toasts()).toEqual([]);
  });

  it('encola mensajes con id incremental', () => {
    service.show('uno');
    service.show('dos', 'info');

    expect(service.toasts()).toEqual([
      { id: 1, message: 'uno', type: 'success' },
      { id: 2, message: 'dos', type: 'info' },
    ]);
  });

  it('elimina el toast a los 5 segundos', () => {
    service.show('uno');

    vi.advanceTimersByTime(4999);
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(service.toasts()).toHaveLength(0);
  });

  it('permite cerrar un toast específico', () => {
    service.show('uno');
    service.show('dos');

    service.clear(service.toasts()[0].id);

    expect(service.toasts().map((toast) => toast.message)).toEqual(['dos']);
  });
});
