import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserRoleFormComponent } from './user-role-form-component';

describe('UserRoleFormComponent', () => {
  let component: UserRoleFormComponent;
  let fixture: ComponentFixture<UserRoleFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserRoleFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserRoleFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('no emite si el nombre está vacío y muestra el error', () => {
    const emitSpy = vi.spyOn(component.submitted, 'emit');

    (component as any).onSubmit();

    expect(emitSpy).not.toHaveBeenCalled();
    expect((component as any).fieldErrors()['name']).toBe('El nombre del rol es obligatorio');
  });

  it('emite el nombre recortado cuando es válido', () => {
    const emitSpy = vi.spyOn(component.submitted, 'emit');

    (component as any).onNameChange('  Director  ');
    (component as any).onSubmit();

    expect(emitSpy).toHaveBeenCalledWith({ id: 0, data: { name: 'Director' } });
  });
});
