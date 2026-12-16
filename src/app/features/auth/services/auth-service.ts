import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/services/api-service';
import { Me } from '@shared/models/auth-profile';
import { API_ENDPOINTS } from '@shared/constants/routes-constant';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiService = inject(ApiService);

  loginGoogle(accessToken: string): Observable<Me> {
    return this.apiService.post<Me, { access_token: string }>(`${API_ENDPOINTS.AUTH}/google`, {
      access_token: accessToken,
    });
  }

  me(): Observable<Me> {
    return this.apiService.get<Me>(`${API_ENDPOINTS.AUTH}/me`);
  }

  logout(): Observable<void> {
    return this.apiService.post<void, null>(`${API_ENDPOINTS.AUTH}/logout`, null);
  }
}
