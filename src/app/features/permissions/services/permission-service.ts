import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { Permission, PermissionSummary } from '@features/permissions/models/permission-models';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';
import { PaginationResponse } from '@shared/models/pagination-model';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly apiService = inject(ApiService);

  getPermissions(
    collaboratorId: number, year: number, page = 1, limit = 10,
  ): Observable<PaginationResponse<Permission>> {
    return this.apiService.get<PaginationResponse<Permission>>(
      `${API_ENDPOINTS.PERMISSIONS}?collaborator_id=${collaboratorId}&year=${year}&page=${page}&limit=${limit}`,
    );
  }

  getSummary(collaboratorId: number, year: number): Observable<PermissionSummary> {
    return this.apiService.get<PermissionSummary>(
      `${API_ENDPOINTS.PERMISSIONS}/summary/${collaboratorId}?year=${year}`,
    );
  }
}
