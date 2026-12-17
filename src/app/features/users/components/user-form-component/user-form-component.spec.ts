import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { UserFormComponent } from './user-form-component';
import { User } from '@features/users/models/user-models';

const user: User = {
  id_user: 1,
  email: 'admin@test.com',
  is_enabled: true,
  user_role: {
    id_user_role: 1,
    name: 'Administrador/a',
    is_enabled: true,
    created_at: '2026-01-01T00:00:00',
    updated_at: '2026-01-01T00:00:00',
  },
  collaborator: null,
  has_google_identity: true,
  created_at: '2026-01-01T00:00:00',
  updated_at: '2026-01-01T00:00:00',
};

const collaborator = {
  id_collaborator: 3,
  rut: '12345678-9',
  first_name: 'Ana',
  last_name: 'Pérez',
  maternal_last_name: null,
  union_status: { id_union_status: 1, name: 'No sindicalizado', days: 5 },
  work_places: [],
};

describe('UserFormComponent', () => {
  let component: UserFormComponent;
  let fixture: ComponentFixture<UserFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserFormComponent],
      providers: [
        {
          provide: CollaboratorService,
          useValue: { getAll: () => of({ page: 1, limit: 10, total: 0, items: [] }) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('no emite si no hay rol seleccionado', () => {
    const emitSpy = vi.spyOn(component.created, 'emit');

    (component as any).onSubmit();

    expect(emitSpy).not.toHaveBeenCalled();
    expect((component as any).fieldErrors()['role']).toBe('Selecciona un rol');
  });

  it('emite el rol seleccionado al editar', async () => {
    fixture.componentRef.setInput('model', user);
    await fixture.whenStable();
    const emitSpy = vi.spyOn(component.submitted, 'emit');

    (component as any).onRoleChange('2');
    (component as any).onSubmit();

    expect(emitSpy).toHaveBeenCalledWith({ id: 1, data: { user_role_id: 2 } });
  });

  it('incluye el correo al editar si no hay identidad Google', async () => {
    fixture.componentRef.setInput('model', { ...user, has_google_identity: false, email: 'viejo@test.com' });
    await fixture.whenStable();
    const emitSpy = vi.spyOn(component.submitted, 'emit');

    (component as any).onEmailChange('nuevo@test.com');
    (component as any).onRoleChange('2');
    (component as any).onSubmit();

    expect(emitSpy).toHaveBeenCalledWith({
      id: 1,
      data: { user_role_id: 2, email: 'nuevo@test.com' },
    });
  });

  it('crea el usuario con email, rol y colaborador', () => {
    const emitSpy = vi.spyOn(component.created, 'emit');

    (component as any).onRoleChange('2');
    (component as any).onEmailChange('nuevo@test.com');
    (component as any).onSelectCollaborator(collaborator);
    (component as any).onSubmit();

    expect(emitSpy).toHaveBeenCalledWith({
      email: 'nuevo@test.com',
      user_role_id: 2,
      collaborator_id: 3,
    });
  });

  it('no crea si el correo es inválido', () => {
    const emitSpy = vi.spyOn(component.created, 'emit');

    (component as any).onRoleChange('2');
    (component as any).onEmailChange('correo-malo');
    (component as any).onSubmit();

    expect(emitSpy).not.toHaveBeenCalled();
    expect((component as any).fieldErrors()['email']).toBe('El correo no es válido');
  });
});
