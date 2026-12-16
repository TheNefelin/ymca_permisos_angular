import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { WorkPlace, WorkPlaceRequest } from '@features/work-places/models/work-place-models';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';
import { PaginationResponse } from '@shared/models/pagination-model';

@Injectable({ providedIn: 'root' })
export class WorkPlaceService {
  private readonly apiService = inject(ApiService);

  getWorkPlaces(
    page = 1,
    limit = 10,
    search = '',
    areaId: number | null = null,
  ): Observable<PaginationResponse<WorkPlace>> {
    let endpoint = `${API_ENDPOINTS.WORK_PLACES}?page=${page}&limit=${limit}`;
    if (search) endpoint += `&search=${encodeURIComponent(search)}`;
    if (areaId) endpoint += `&area_id=${areaId}`;
    return this.apiService.get<PaginationResponse<WorkPlace>>(endpoint);
  }

  createWorkPlace(data: WorkPlaceRequest): Observable<WorkPlace> {
    return this.apiService.post<WorkPlace, WorkPlaceRequest>(API_ENDPOINTS.WORK_PLACES, data);
  }

  updateWorkPlace(id: number, data: WorkPlaceRequest): Observable<WorkPlace> {
    return this.apiService.put<WorkPlace, WorkPlaceRequest>(`${API_ENDPOINTS.WORK_PLACES}/${id}`, data);
  }

  setWorkPlaceEnabled(id: number, isEnabled: boolean): Observable<WorkPlace> {
    return this.apiService.patch<WorkPlace, { is_enabled: boolean }>(
      `${API_ENDPOINTS.WORK_PLACES}/${id}/enabled`,
      { is_enabled: isEnabled },
    );
  }

  deleteWorkPlace(id: number): Observable<void> {
    return this.apiService.delete<void>(`${API_ENDPOINTS.WORK_PLACES}/${id}`);
  }
}
