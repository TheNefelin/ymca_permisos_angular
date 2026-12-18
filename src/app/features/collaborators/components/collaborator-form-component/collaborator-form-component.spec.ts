import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CollaboratorFormComponent } from './collaborator-form-component';

describe('CollaboratorFormComponent', () => {
  let component: CollaboratorFormComponent;
  let fixture: ComponentFixture<CollaboratorFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CollaboratorFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CollaboratorFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('valida el formato del RUT', () => {
    (component as any).onRutChange('123');
    (component as any).onSubmit();

    expect((component as any).fieldErrors()['rut']).toBe('El RUT debe tener el formato 12345678-9');
  });

  it('sanea caracteres y largos inválidos del RUT', () => {
    (component as any).onRutChange('SSSSSS12.345.678-kk-9');
    expect((component as any).formData().rut).toBe('12345678-K');

    (component as any).onRutChange('1234567890123');
    expect((component as any).formData().rut).toBe('12345678');
  });

  it('valida el dígito verificador al salir del campo', () => {
    (component as any).onRutChange('12345678-9');
    (component as any).onRutBlur();

    expect((component as any).fieldErrors()['rut']).toBe('El RUT no es válido');
  });

  it('emite el área seleccionada', () => {
    const emitSpy = vi.spyOn(component.areaChanged, 'emit');

    (component as any).onAreaChange('2');
    expect(emitSpy).toHaveBeenCalledWith(2);

    (component as any).onAreaChange('0');
    expect(emitSpy).toHaveBeenCalledWith(null);
  });

  it('emite el colaborador normalizado', () => {
    const emitSpy = vi.spyOn(component.submitted, 'emit');

    (component as any).onRutChange('12.345.678-5');
    (component as any).onNameChange('firstName', 'Ana');
    (component as any).onNameChange('lastName', 'Pérez');
    (component as any).onUnionStatusChange('1');
    (component as any).onPositionChange('1');
    (component as any).toggleWorkPlace(2);
    (component as any).onSubmit();

    expect(emitSpy).toHaveBeenCalledWith({
      id: 0,
      data: {
        rut: '12345678-5',
        first_name: 'Ana',
        last_name: 'Pérez',
        maternal_last_name: null,
        union_status_id: 1,
        position_id: 1,
        work_place_ids: [2],
      },
    });
  });
});
