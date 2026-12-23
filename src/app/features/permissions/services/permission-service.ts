import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { Permission, PermissionById, PermissionCatalogs, PermissionRequest, PermissionSummary } from '@features/permissions/models/permission-models';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';
import { PaginationResponse } from '@shared/models/pagination-model';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly apiService = inject(ApiService);

  getPermissions(
    collaboratorId: number | null, year: number | null, page = 1, limit = 10,
  ): Observable<PaginationResponse<Permission>> {
    let endpoint = `${API_ENDPOINTS.PERMISSIONS}?page=${page}&limit=${limit}`;
    if (collaboratorId) endpoint += `&collaborator_id=${collaboratorId}`;
    if (year) endpoint += `&year=${year}`;
    return this.apiService.get<PaginationResponse<Permission>>(endpoint);
  }

  getSummary(collaboratorId: number, year: number): Observable<PermissionSummary> {
    return this.apiService.get<PermissionSummary>(
      `${API_ENDPOINTS.PERMISSIONS}/summary/${collaboratorId}?year=${year}`,
    );
  }

  getCatalogs(): Observable<PermissionCatalogs> {
    return this.apiService.get<PermissionCatalogs>(`${API_ENDPOINTS.PERMISSIONS}/catalogs`);
  }

  grantPermission(id: number): Observable<Permission> {
    return this.apiService.patch<Permission, Record<string, never>>(
      `${API_ENDPOINTS.PERMISSIONS}/${id}/grant`, {},
    );
  }

  cancelPermission(id: number): Observable<Permission> {
    return this.apiService.patch<Permission, Record<string, never>>(
      `${API_ENDPOINTS.PERMISSIONS}/${id}/cancel`, {},
    );
  }

  createPermission(data: PermissionRequest): Observable<Permission> {
    return this.apiService.post<Permission, PermissionRequest>(API_ENDPOINTS.PERMISSIONS, data);
  }

  getPermissionById(id: number): Observable<PermissionById> {
    return this.apiService.get<PermissionById>(`${API_ENDPOINTS.PERMISSIONS}/${id}`);
  }
}
