import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { Position, PositionRequest } from '@features/positions/models/position-models';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';
import { PaginationResponse } from '@shared/models/pagination-model';

@Injectable({ providedIn: 'root' })
export class PositionService {
  private readonly apiService = inject(ApiService);

  getPositions(page = 1, limit = 10, search = ''): Observable<PaginationResponse<Position>> {
    let endpoint = `${API_ENDPOINTS.POSITIONS}?page=${page}&limit=${limit}`;
    if (search) endpoint += `&search=${encodeURIComponent(search)}`;
    return this.apiService.get<PaginationResponse<Position>>(endpoint);
  }

  createPosition(data: PositionRequest): Observable<Position> {
    return this.apiService.post<Position, PositionRequest>(API_ENDPOINTS.POSITIONS, data);
  }

  updatePosition(id: number, data: PositionRequest): Observable<Position> {
    return this.apiService.put<Position, PositionRequest>(`${API_ENDPOINTS.POSITIONS}/${id}`, data);
  }

  setPositionEnabled(id: number, isEnabled: boolean): Observable<Position> {
    return this.apiService.patch<Position, { is_enabled: boolean }>(
      `${API_ENDPOINTS.POSITIONS}/${id}/enabled`,
      { is_enabled: isEnabled },
    );
  }

  deletePosition(id: number): Observable<void> {
    return this.apiService.delete<void>(`${API_ENDPOINTS.POSITIONS}/${id}`);
  }
}
