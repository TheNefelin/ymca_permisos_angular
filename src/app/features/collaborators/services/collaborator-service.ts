import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { Collaborator, CollaboratorRequest } from '@features/collaborators/models/collaborator-models';
import { UnionStatus } from '@features/union-statuses/models/union-status-models';
import { PaginationResponse } from '@shared/models/pagination-model';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';

@Injectable({ providedIn: 'root' })
export class CollaboratorService {
  private readonly apiService = inject(ApiService);

  private endpoint(
    page: number, limit: number, search = '',
    areaId: number | null = null, workPlaceId: number | null = null,
  ): string {
    let endpoint = `${API_ENDPOINTS.COLLABORATORS}?page=${page}&limit=${limit}`;
    if (search) endpoint += `&search=${encodeURIComponent(search)}`;
    if (areaId) endpoint += `&area_id=${areaId}`;
    if (workPlaceId) endpoint += `&work_place_id=${workPlaceId}`;
    return endpoint;
  }

  getAllUrl(
    page = 1, limit = 100, search = '',
    areaId: number | null = null, workPlaceId: number | null = null,
  ): string {
    return this.apiService.url(this.endpoint(page, limit, search, areaId, workPlaceId));
  }

  getAll(
    page = 1, limit = 100, search = '',
    areaId: number | null = null, workPlaceId: number | null = null,
  ): Observable<PaginationResponse<Collaborator>> {
    return this.apiService.get<PaginationResponse<Collaborator>>(
      this.endpoint(page, limit, search, areaId, workPlaceId),
    );
  }

  getById(id: number): Observable<Collaborator> {
    return this.apiService.get<Collaborator>(`${API_ENDPOINTS.COLLABORATORS}/${id}`);
  }

  getUnionStatuses(): Observable<UnionStatus[]> {
    return this.apiService.get<UnionStatus[]>(`${API_ENDPOINTS.COLLABORATORS}/union-statuses`);
  }

  create(data: CollaboratorRequest): Observable<Collaborator> {
    return this.apiService.post<Collaborator, CollaboratorRequest>(API_ENDPOINTS.COLLABORATORS, data);
  }

  update(id: number, data: CollaboratorRequest): Observable<Collaborator> {
    return this.apiService.put<Collaborator, CollaboratorRequest>(`${API_ENDPOINTS.COLLABORATORS}/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.apiService.delete<void>(`${API_ENDPOINTS.COLLABORATORS}/${id}`);
  }
}
