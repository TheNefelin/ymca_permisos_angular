import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AreaFormComponent } from './area-form-component';

describe('AreaFormComponent', () => {
  let component: AreaFormComponent;
  let fixture: ComponentFixture<AreaFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AreaFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AreaFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('valida el nombre obligatorio', () => {
    (component as any).onSubmit();
    expect((component as any).fieldErrors()['name']).toBe('El nombre del área es obligatorio');
  });

  it('emite el área normalizada', () => {
    const emitSpy = vi.spyOn(component.submitted, 'emit');

    (component as any).onNameChange('  PROGRAMA SENDA  ');
    (component as any).onSubmit();

    expect(emitSpy).toHaveBeenCalledWith({ id: 0, data: { name: 'PROGRAMA SENDA' } });
  });
});
