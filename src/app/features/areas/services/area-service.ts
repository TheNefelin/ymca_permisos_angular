import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { Area, AreaRequest } from '@features/areas/models/area-models';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';
import { PaginationResponse } from '@shared/models/pagination-model';

@Injectable({ providedIn: 'root' })
export class AreaService {
  private readonly apiService = inject(ApiService);

  getAreas(page = 1, limit = 10, search = ''): Observable<PaginationResponse<Area>> {
    let endpoint = `${API_ENDPOINTS.AREAS}?page=${page}&limit=${limit}`;
    if (search) endpoint += `&search=${encodeURIComponent(search)}`;
    return this.apiService.get<PaginationResponse<Area>>(endpoint);
  }

  createArea(data: AreaRequest): Observable<Area> {
    return this.apiService.post<Area, AreaRequest>(API_ENDPOINTS.AREAS, data);
  }

  updateArea(id: number, data: AreaRequest): Observable<Area> {
    return this.apiService.put<Area, AreaRequest>(`${API_ENDPOINTS.AREAS}/${id}`, data);
  }

  setAreaEnabled(id: number, isEnabled: boolean): Observable<Area> {
    return this.apiService.patch<Area, { is_enabled: boolean }>(
      `${API_ENDPOINTS.AREAS}/${id}/enabled`,
      { is_enabled: isEnabled },
    );
  }

  deleteArea(id: number): Observable<void> {
    return this.apiService.delete<void>(`${API_ENDPOINTS.AREAS}/${id}`);
  }
}
