import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { PaginationState } from '@shared/base/pagination-state';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { UserRoleFormComponent } from '@features/user-roles/components/user-role-form-component/user-role-form-component';
import { UserRole, UserRoleRequest } from '@features/user-roles/models/user-role-models';
import { UserRoleService } from '@features/user-roles/services/user-role-service';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { IsEnabledComponent } from '@shared/components/is-enabled-component/is-enabled-component';
import { PaginationComponent } from '@shared/components/pagination-component/pagination-component';
import { ToastService } from '@core/services/toast-service';
import { ConfirmService } from '@core/services/confirm-service';
import { InputLimitComponent } from '@shared/components/input-limit-component/input-limit-component';
import { InputSearchComponent } from '@shared/components/input-search-component/input-search-component';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';
import { USER_ROLE } from '@shared/constants/routes-constant';

@Component({
  imports: [DatePipe, LoadingComponent, UserRoleFormComponent, ButtonComponent, IsEnabledComponent, PaginationComponent, InputLimitComponent, InputSearchComponent, MessageErrorComponent],
  selector: 'app-user-role-list-page',
  templateUrl: './user-role-list-page.html',
})
export class UserRoleListPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly userRoleService = inject(UserRoleService);
  private readonly toastService = inject(ToastService);
  private readonly confirmService = inject(ConfirmService);

  //-- STATES ---------------------------------------------------------------
  protected readonly pagination = new PaginationState();

  // FETCH-SERVICES-STATES --------------------------------------------------
  protected readonly userRolePaginationListRX = rxResource({
    params: () => this.pagination.payload(),
    stream: ({ params }) => this.userRoleService.getAll(params),
  });

  protected readonly userRole = {
    dataList: computed<UserRole[]>(() => this.userRolePaginationListRX.value()?.items ?? []),
    total: computed<number>(() => this.userRolePaginationListRX.value()?.total ?? 0),
    totalPages: computed<number>(() =>Math.max(1, Math.ceil((this.userRolePaginationListRX.value()?.total ?? 0) / this.pagination.limit()))),
    isLoading: computed<boolean>(() => this.userRolePaginationListRX.isLoading()),
    isSaving: signal<boolean>(false),
    showModal: signal<boolean>(false),
    selectedItem: signal<UserRole | null>(null),
    listErrorMessage: computed<string | null>(() =>
      this.userRolePaginationListRX.error() ? 'No se pudo cargar la lista de roles.' : null),
    mutationError: signal<string | null>(null),
  };

  //-- HANDLERS --------------------------------------------------------------
  protected onCreate(): void {
    this.userRole.selectedItem.set(null);
    this.userRole.mutationError.set(null);
    this.userRole.showModal.set(true);
  }

  protected onEdit(item: UserRole): void {
    this.userRole.selectedItem.set(item);
    this.userRole.mutationError.set(null);
    this.userRole.showModal.set(true);
  }

  protected onClear(): void {
    this.userRole.showModal.set(false);
    this.userRole.selectedItem.set(null);
    this.userRole.mutationError.set(null);
  }

  protected onSearchChange(search: string): void {
    this.pagination.search.set(search);
    this.pagination.currentPage.set(1);
  }

  protected onLimitChange(limit: number | null): void {
    this.pagination.limit.set(limit ?? 10);
    this.pagination.currentPage.set(1);
  }

  protected onRefresh(): void {
    this.userRolePaginationListRX.reload();
  }

  protected onSubmit(event: { id: number; data: UserRoleRequest }): void {
    this.userRole.isSaving.set(true);
    this.userRole.mutationError.set(null);
    const action = event.id === 0
      ? this.userRoleService.create(event.data)
      : this.userRoleService.update(event.id, event.data);

    action.pipe(finalize(() => this.userRole.isSaving.set(false))).subscribe({
      next: () => {
        this.toastService.show(event.id === 0 ? 'Rol creado correctamente' : 'Rol actualizado correctamente');
        this.onClear();
        this.userRolePaginationListRX.reload();
      },
      error: (error) => this.userRole.mutationError.set(this.describe(error)),
    });
  }

  protected onToggle(item: UserRole): void {
    this.userRoleService.setEnabled(item.id_user_role, !item.is_enabled).subscribe({
      next: () => {
        this.toastService.show(item.is_enabled ? 'Rol desactivado correctamente' : 'Rol activado correctamente');
        this.userRolePaginationListRX.reload();
      },
      error: (error) => this.userRole.mutationError.set(this.describe(error)),
    });
  }

  protected async onDelete(item: UserRole): Promise<void> {
    const confirmed = await this.confirmService.confirm({
      title: 'Eliminar rol',
      message: `¿Eliminar el rol "${item.name}"? Esta acción no se puede deshacer.`,
    });
    if (!confirmed) return;

    this.userRoleService.delete(item.id_user_role).subscribe({
      next: () => this.userRolePaginationListRX.reload(),
      error: (error) => this.userRole.mutationError.set(this.describe(error)),
    });
  }

  //-- METHODS --------------------------------------------------------------
  protected isAdmin(item: UserRole): boolean {
    return item.name === USER_ROLE.ADMIN;
  }

  private describe(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'Ocurrió un error inesperado';
    }
    return 'Ocurrió un error inesperado';
  }
}
