import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { rxResource, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, of } from 'rxjs';
import { Collaborator } from '@features/collaborators/models/collaborator-models';
import { CollaboratorService } from '@features/collaborators/services/collaborator-service';
import { User, UserCreateRequest, UserUpdateRequest } from '@features/users/models/user-models';
import { UserRole } from '@features/user-roles/models/user-role-models';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { PaginationResponse } from '@shared/models/pagination-model';

const EMPTY_PAGE: PaginationResponse<Collaborator> = { page: 1, limit: 10, total: 0, items: [] };

interface UserFormValue {
  email: string;
  userRoleId: number;
}

const EMPTY_FORM: UserFormValue = { email: '', userRoleId: 0 };

@Component({
  imports: [FormsModule, ButtonComponent, MessageErrorComponent],
  selector: 'app-user-form-component',
  templateUrl: './user-form-component.html',
})
export class UserFormComponent {
  //-- INPUTS / OUTPUTS -------------------------------------------------------
  readonly model = input<User | null>(null);
  readonly roles = input<UserRole[]>([]);
  readonly isSaving = input<boolean>(false);
  readonly serverError = input<string | null>(null);
  readonly submitted = output<{ id: number; data: UserUpdateRequest }>();
  readonly created = output<UserCreateRequest>();
  readonly closed = output<void>();

  //-- SERVICES --------------------------------------------------------------
  private readonly collaboratorService = inject(CollaboratorService);

  //-- STATES ---------------------------------------------------------------
  protected readonly formData = linkedSignal<User | null, UserFormValue>({
    source: this.model,
    computation: (item) => item
      ? { email: item.email, userRoleId: item.user_role.id_user_role }
      : { ...EMPTY_FORM },
  });
  protected readonly fieldErrors = signal<Record<string, string>>({});
  protected readonly selectedCollaborator = signal<Collaborator | null>(null);
  protected readonly isEditing = computed(() => this.model() !== null);
  protected readonly isEmailLocked = computed(() => this.model()?.has_google_identity ?? false);

  private readonly collaboratorSearch = signal('');
  private readonly debouncedSearch = toSignal(
    toObservable(this.collaboratorSearch).pipe(debounceTime(300), distinctUntilChanged()),
    { initialValue: '' },
  );

  protected readonly collaboratorRX = rxResource({
    params: () => this.debouncedSearch(),
    stream: ({ params }) => params
      ? this.collaboratorService.getAll(1, 10, params)
      : of(EMPTY_PAGE),
  });

  //-- HANDLERS --------------------------------------------------------------
  protected onEmailChange(value: string): void {
    this.formData.update((form) => ({ ...form, email: value }));
    this.clearError('email');
  }

  protected onRoleChange(value: string): void {
    this.formData.update((form) => ({ ...form, userRoleId: Number(value) }));
    this.clearError('role');
  }

  protected onSearchInput(event: Event): void {
    this.collaboratorSearch.set((event.target as HTMLInputElement).value);
  }

  protected onSelectCollaborator(item: Collaborator): void {
    this.selectedCollaborator.set(item);
    this.collaboratorSearch.set('');
  }

  protected onClearCollaborator(): void {
    this.selectedCollaborator.set(null);
  }

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const errors = this.validateFormOnSubmit();
    this.fieldErrors.set(errors);
    if (Object.keys(errors).length > 0) return;

    const current = this.model();
    const form = this.formData();
    if (current) {
      const data: UserUpdateRequest = { user_role_id: form.userRoleId };
      const email = form.email.trim().toLowerCase();
      if (!current.has_google_identity && email !== current.email) data.email = email;
      this.submitted.emit({ id: current.id_user, data });
      return;
    }

    this.created.emit({
      email: form.email.trim().toLowerCase(),
      user_role_id: form.userRoleId,
      collaborator_id: this.selectedCollaborator()?.id_collaborator ?? null,
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }

  //-- METHODS --------------------------------------------------------------
  private clearError(field: string): void {
    if (!this.fieldErrors()[field]) return;
    const errors = { ...this.fieldErrors() };
    delete errors[field];
    this.fieldErrors.set(errors);
  }

  private validateFormOnSubmit(): Record<string, string> {
    const errors: Record<string, string> = {};
    const form = this.formData();

    if (!form.userRoleId) errors['role'] = 'Selecciona un rol';

    const email = form.email.trim();
    if (!this.isEmailLocked()) {
      if (!email) errors['email'] = 'El correo es obligatorio';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors['email'] = 'El correo no es válido';
    }

    return errors;
  }
}
