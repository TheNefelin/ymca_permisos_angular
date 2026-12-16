import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { LoginGoogleComponent } from '@features/auth/components/login-google-component/login-google-component';
import { AuthService } from '@features/auth/services/auth-service';
import { GoogleIdentityService, GooglePopupClosedError } from '@features/auth/services/google-identity-service';
import { SessionService } from '@core/services/session-service';
import { ROUTES } from '@shared/constants/routes-constant';
import { MessageErrorComponent } from '@shared/components/message-error-component/message-error-component';

@Component({
  imports: [LoginGoogleComponent, MessageErrorComponent],
  selector: 'app-login-page',
  templateUrl: './login-page.html',
})
export class LoginPage {
  //-- SERVICES --------------------------------------------------------------
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly sessionService = inject(SessionService);
  private readonly googleIdentity = inject(GoogleIdentityService);

  //-- STATES ---------------------------------------------------------------
  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  //-- HANDLERS --------------------------------------------------------------
  protected async loginGoogle(): Promise<void> {
    this.loading.set(true);
    this.errorMessage.set(null);
    try {
      const accessToken = await this.googleIdentity.getAccessToken();
      this.authService
        .loginGoogle(accessToken)
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe({
          next: (user) => {
            this.sessionService.setUser(user);
            this.router.navigate(['/', ROUTES.COLLABORATORS]);
          },
          error: (error) => this.errorMessage.set(this.describeError(error)),
        });
    } catch (error) {
      if (!(error instanceof GooglePopupClosedError)) {
        this.errorMessage.set(error instanceof Error ? error.message : 'No se pudo iniciar sesión');
      }
      this.loading.set(false);
    }
  }

  //-- METHODS --------------------------------------------------------------
  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.detail ?? 'No se pudo iniciar sesión';
    }
    return 'No se pudo iniciar sesión';
  }
}
