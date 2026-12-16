import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';

export interface PublicConfig {
  google_client_id: string;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly apiService = inject(ApiService);

  getConfig(): Observable<PublicConfig> {
    return this.apiService.get<PublicConfig>(API_ENDPOINTS.CONFIG);
  }
}
