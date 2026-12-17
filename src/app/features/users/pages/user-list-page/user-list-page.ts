import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ToastService } from '@core/services/toast-service';
import { ConfirmService } from '@core/services/confirm-service';
import { UserFormComponent } from '@features/users/components/user-form-component/user-form-component';
import { User, UserCreateRequest, UserUpdateRequest } from '@features/users/models/user-models';
import { UserService } from '@features/users/services/user-service';
import { UserRole } from '@features/user-roles/models/user-role-models';
import { UserRoleService } from '@features/user-roles/services/user-role-service';
import { PaginationState } from '@shared/base/pagination-state';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { PaginationComponent } from '@shared/components/pagination-component/pagination-component';
import { InputLimitComponent } from '@shared/components/input-limit-component/input-limit-component';
import { InputSearchComponent } from '@shared/components/input-search-component/input-search-component';
import { IsEnabledComponent } from '@shared/components/is-enabled-component/is-enabled-component';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [
    LoadingComponent, PaginationComponent, InputLimitComponent, InputSearchComponent,
    IsEnabledComponent, ButtonComponent, MessageErrorComponent, UserFormComponent,
  ],
  selector: 'app-user-list-page',
  templateUrl: './user-list-page.html',
})
export class UserListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly userService = inject(UserService);
  private readonly userRoleService = inject(UserRoleService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected readonly userPaginationListRX = rxResource({
    params: () => this.pagination.payload(),
    stream: ({ params }) => this.userService.getAll(params),
  });

  protected readonly userRoleCatalogRX = rxResource({
    params: () => 1,
    stream: () => this.userRoleService.getAll({ page: 1, limit: 100, search: '' }),
  });

  protected readonly users = {
    dataList: computed<User[]>(() => this.userPaginationListRX.value()?.items ?? []),
    total: computed<number>(() => this.userPaginationListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>
      Math.max(1, Math.ceil((this.userPaginationListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.userPaginationListRX.isLoading()),
    listErrorMessage: computed<string | null>(() =>
      this.userPaginationListRX.error() ? 'No se pudo cargar la lista de usuarios.' : null),
    isSaving: signal<boolean>(false),
    showModal: signal<boolean>(false),
    selectedItem: signal<User | null>(null),
    mutationError: signal<string | null>(null),
  };

  protected readonly roles = computed<UserRole[]>(() => this.userRoleCatalogRX.value()?.items ?? []);

  //-- HANDLERS --------------------------------------------------------------
  protected onSearchChange(search: string): void {
    this.pagination.search.set(search);
    this.pagination.currentPage.set(1);
  }

  protected onLimitChange(limit: number | null): void {
    this.pagination.limit.set(limit ?? 10);
    this.pagination.currentPage.set(1);
  }

  protected onRefresh(): void {
    this.userPaginationListRX.reload();
  }

  protected onCreate(): void {
    this.users.selectedItem.set(null);
    this.users.mutationError.set(null);
    this.users.showModal.set(true);
  }

  protected onEdit(item: User): void {
    this.users.selectedItem.set(item);
    this.users.mutationError.set(null);
    this.users.showModal.set(true);
  }

  protected onClear(): void {
    this.users.showModal.set(false);
    this.users.selectedItem.set(null);
    this.users.mutationError.set(null);
  }

  protected onSubmit(event: { id: number; data: UserUpdateRequest }): void {
    this.users.isSaving.set(true);
    this.users.mutationError.set(null);

    this.userService.update(event.id, event.data)
      .pipe(finalize(() => this.users.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.toastService.show('Usuario actualizado correctamente');
          this.onClear();
          this.userPaginationListRX.reload();
        },
        error: (error) => this.users.mutationError.set(this.describe(error)),
      });
  }

  protected onCreateUser(data: UserCreateRequest): void {
    this.users.isSaving.set(true);
    this.users.mutationError.set(null);

    this.userService.create(data)
      .pipe(finalize(() => this.users.isSaving.set(false)))
      .subscribe({
        next: () => {
          this.toastService.show('Usuario creado correctamente');
          this.onClear();
          this.userPaginationListRX.reload();
        },
        error: (error) => this.users.mutationError.set(this.describe(error)),
      });
  }

  protected async onDelete(item: User): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar usuario',
      message: `¿Eliminar el usuario "${item.email}"? Esta acción no se puede deshacer.`,
    });
    if (!confirmed) return;

    this.userService.delete(item.id_user).subscribe({
      next: () => {
        this.toastService.show('Usuario eliminado correctamente');
        this.userPaginationListRX.reload();
      },
      error: (error) => this.users.mutationError.set(this.describe(error)),
    });
  }

  protected onToggle(item: User): void {
    this.userService.setEnabled(item.id_user, !item.is_enabled).subscribe({
      next: () => {
        this.toastService.show(item.is_enabled ? 'Usuario desactivado correctamente' : 'Usuario activado correctamente');
        this.userPaginationListRX.reload();
      },
      error: (error) => this.users.mutationError.set(this.describe(error)),
    });
  }

  //-- METHODS --------------------------------------------------------------
  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }
}
