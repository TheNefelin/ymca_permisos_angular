import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import {
  CollaboratorImportResult, CollaboratorImportTemplate,
} from '@features/configuration/models/configuration-models';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';

@Injectable({ providedIn: 'root' })
export class ConfigurationService {
  private readonly apiService = inject(ApiService);

  getCollaboratorImportTemplate(): Observable<CollaboratorImportTemplate> {
    return this.apiService.get<CollaboratorImportTemplate>(
      `${API_ENDPOINTS.COLLABORATORS}/import/template`,
    );
  }

  importCollaborators(content: string): Observable<CollaboratorImportResult> {
    return this.apiService.post<CollaboratorImportResult, { content: string }>(
      `${API_ENDPOINTS.COLLABORATORS}/import`, { content },
    );
  }

  exportEntity(entity: string): Observable<Blob> {
    return this.apiService.getBlob(`export/${entity}`);
  }

  exportAll(): Observable<Blob> {
    return this.apiService.getBlob('export');
  }
}
