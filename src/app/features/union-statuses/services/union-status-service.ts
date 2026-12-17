import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { UnionStatus, UnionStatusRequest } from '@features/union-statuses/models/union-status-models';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';
import { PaginationResponse } from '@shared/models/pagination-model';

@Injectable({ providedIn: 'root' })
export class UnionStatusService {
  private readonly apiService = inject(ApiService);

  getUnionStatuses(page = 1, limit = 10, search = ''): Observable<PaginationResponse<UnionStatus>> {
    let endpoint = `${API_ENDPOINTS.UNION_STATUSES}?page=${page}&limit=${limit}`;
    if (search) endpoint += `&search=${encodeURIComponent(search)}`;
    return this.apiService.get<PaginationResponse<UnionStatus>>(endpoint);
  }

  createUnionStatus(data: UnionStatusRequest): Observable<UnionStatus> {
    return this.apiService.post<UnionStatus, UnionStatusRequest>(API_ENDPOINTS.UNION_STATUSES, data);
  }

  updateUnionStatus(id: number, data: UnionStatusRequest): Observable<UnionStatus> {
    return this.apiService.put<UnionStatus, UnionStatusRequest>(
      `${API_ENDPOINTS.UNION_STATUSES}/${id}`, data,
    );
  }

  setUnionStatusEnabled(id: number, isEnabled: boolean): Observable<UnionStatus> {
    return this.apiService.patch<UnionStatus, { is_enabled: boolean }>(
      `${API_ENDPOINTS.UNION_STATUSES}/${id}/enabled`,
      { is_enabled: isEnabled },
    );
  }

  deleteUnionStatus(id: number): Observable<void> {
    return this.apiService.delete<void>(`${API_ENDPOINTS.UNION_STATUSES}/${id}`);
  }
}
