import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { PaginationResponse } from '@shared/models/pagination-model';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';
import { UserRole, UserRoleRequest } from '@features/user-roles/models/user-role-models';

@Injectable({ providedIn: 'root' })
export class UserRoleService {
  private readonly apiService = inject(ApiService);

  getAll(params: { page: number; limit: number; search: string }): Observable<PaginationResponse<UserRole>> {
    let endpoint = `${API_ENDPOINTS.USER_ROLES}?page=${params.page}&limit=${params.limit}`;
    if (params.search) endpoint += `&search=${encodeURIComponent(params.search)}`;
    return this.apiService.get<PaginationResponse<UserRole>>(endpoint);
  }

  getById(id: number): Observable<UserRole> {
    return this.apiService.get<UserRole>(`${API_ENDPOINTS.USER_ROLES}/${id}`);
  }

  create(data: UserRoleRequest): Observable<UserRole> {
    return this.apiService.post<UserRole, UserRoleRequest>(API_ENDPOINTS.USER_ROLES, data);
  }

  update(id: number, data: UserRoleRequest): Observable<UserRole> {
    return this.apiService.put<UserRole, UserRoleRequest>(`${API_ENDPOINTS.USER_ROLES}/${id}`, data);
  }

  setEnabled(id: number, isEnabled: boolean): Observable<UserRole> {
    return this.apiService.patch<UserRole, { is_enabled: boolean }>(
      `${API_ENDPOINTS.USER_ROLES}/${id}/enabled`,
      { is_enabled: isEnabled },
    );
  }

  delete(id: number): Observable<void> {
    return this.apiService.delete<void>(`${API_ENDPOINTS.USER_ROLES}/${id}`);
  }
}
