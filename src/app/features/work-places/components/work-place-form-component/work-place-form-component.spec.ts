import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WorkPlaceFormComponent } from './work-place-form-component';

describe('WorkPlaceFormComponent', () => {
  let component: WorkPlaceFormComponent;
  let fixture: ComponentFixture<WorkPlaceFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkPlaceFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPlaceFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('valida los campos obligatorios', () => {
    (component as any).onSubmit();

    const errors = (component as any).fieldErrors();
    expect(errors['areaId']).toBe('Selecciona un área');
    expect(errors['name']).toBe('El nombre es obligatorio');
    expect(errors['address']).toBe('La dirección es obligatoria');
  });

  it('emite el lugar de trabajo normalizado', () => {
    const emitSpy = vi.spyOn(component.submitted, 'emit');

    (component as any).onFieldChange('areaId', 2);
    (component as any).onFieldChange('name', '  PAI RUKANTU  ');
    (component as any).onFieldChange('code', '  JUC5245000676  ');
    (component as any).onFieldChange('address', '  5 ORIENTE 265  ');
    (component as any).onSubmit();

    expect(emitSpy).toHaveBeenCalledWith({
      id: 0,
      data: { area_id: 2, name: 'PAI RUKANTU', code: 'JUC5245000676', address: '5 ORIENTE 265' },
    });
  });
});
