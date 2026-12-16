import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalConfirmComponent } from './modal-confirm-component';
import { ConfirmService } from '@core/services/confirm-service';

describe('ModalConfirmComponent', () => {
  let component: ModalConfirmComponent;
  let fixture: ComponentFixture<ModalConfirmComponent>;
  let confirmService: ConfirmService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalConfirmComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalConfirmComponent);
    component = fixture.componentInstance;
    confirmService = TestBed.inject(ConfirmService);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('muestra el diálogo activo', async () => {
    confirmService.confirm({ title: 'Eliminar rol', message: '¿Seguro?' });
    fixture.detectChanges();
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Eliminar rol');
    expect(text).toContain('¿Seguro?');

    confirmService.reject();
  });
});
