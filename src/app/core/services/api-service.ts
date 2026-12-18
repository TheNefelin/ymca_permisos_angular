import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '@environments/environment';

/**
 * Único punto que conoce HttpClient y la URL base de la API.
 * Los servicios de cada feature inyectan este servicio.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  url(endpoint: string): string {
    return `${this.baseUrl}/${endpoint}`;
  }

  get<TResponse>(endpoint: string) {
    return this.http.get<TResponse>(this.url(endpoint));
  }

  getBlob(endpoint: string) {
    return this.http.get(this.url(endpoint), { responseType: 'blob' });
  }

  post<TResponse, TBody>(endpoint: string, body: TBody) {
    return this.http.post<TResponse>(this.url(endpoint), body);
  }

  put<TResponse, TBody>(endpoint: string, body: TBody) {
    return this.http.put<TResponse>(this.url(endpoint), body);
  }

  patch<TResponse, TBody>(endpoint: string, body: TBody) {
    return this.http.patch<TResponse>(this.url(endpoint), body);
  }

  delete<TResponse>(endpoint: string) {
    return this.http.delete<TResponse>(this.url(endpoint));
  }
}
