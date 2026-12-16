import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  error(context: string, message: string, error?: unknown): void {
    console.error(`[${context}] ${message}`, error);
  }
}
