import { TestBed } from '@angular/core/testing';
import { LoggerService } from './logger-service';

describe('LoggerService', () => {
  let service: LoggerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoggerService);
  });

  it('registra el contexto, el mensaje y el error', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const error = new Error('boom');

    service.error('UserListPage', 'delete', error);

    expect(consoleSpy).toHaveBeenCalledWith('[UserListPage] delete', error);
    consoleSpy.mockRestore();
  });
});
