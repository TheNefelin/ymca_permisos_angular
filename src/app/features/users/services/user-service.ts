import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { User, UserCreateRequest, UserUpdateRequest } from '@features/users/models/user-models';
import { PaginationResponse } from '@shared/models/pagination-model';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly apiService = inject(ApiService);

  getAll(params: { page: number; limit: number; search: string }): Observable<PaginationResponse<User>> {
    let endpoint = `${API_ENDPOINTS.USERS}?page=${params.page}&limit=${params.limit}`;
    if (params.search) endpoint += `&search=${encodeURIComponent(params.search)}`;
    return this.apiService.get<PaginationResponse<User>>(endpoint);
  }

  getById(id: number): Observable<User> {
    return this.apiService.get<User>(`${API_ENDPOINTS.USERS}/${id}`);
  }

  create(data: UserCreateRequest): Observable<User> {
    return this.apiService.post<User, UserCreateRequest>(API_ENDPOINTS.USERS, data);
  }

  update(id: number, data: UserUpdateRequest): Observable<User> {
    return this.apiService.put<User, UserUpdateRequest>(`${API_ENDPOINTS.USERS}/${id}`, data);
  }

  setEnabled(id: number, isEnabled: boolean): Observable<User> {
    return this.apiService.patch<User, { is_enabled: boolean }>(
      `${API_ENDPOINTS.USERS}/${id}/enabled`,
      { is_enabled: isEnabled },
    );
  }

  delete(id: number): Observable<void> {
    return this.apiService.delete<void>(`${API_ENDPOINTS.USERS}/${id}`);
  }
}
