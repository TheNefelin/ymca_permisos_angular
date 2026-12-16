import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { finalize } from 'rxjs';
import { SessionService } from '@core/services/session-service';
import { AuthService } from '@features/auth/services/auth-service';
import { MainNavbarComponent } from '@layouts/main-layout/components/main-navbar-component/main-navbar-component';
import { MainSidebarComponent } from '@layouts/main-layout/components/main-sidebar-component/main-sidebar-component';
import { NAVIGATE_MENU_ITEM, USER_ROLE } from '@shared/constants/routes-constant';
import { FooterComponent } from '@shared/components/footer-component/footer-component';

@Component({
  imports: [RouterOutlet, MainNavbarComponent, MainSidebarComponent, FooterComponent],
  selector: 'app-main-layout',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  //-- SERVICES --------------------------------------------------------------
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly sessionService = inject(SessionService);

  //-- STATES ---------------------------------------------------------------
  protected readonly user = this.sessionService.user;
  // Menú según rol; sin rol conocido cae al de menor privilegio (colaborador).
  protected readonly menuItems = computed(() => {
    const role = this.sessionService.user()?.user_role.name;
    return (role && NAVIGATE_MENU_ITEM[role]) || NAVIGATE_MENU_ITEM[USER_ROLE.COLLABORATOR];
  });

  //-- METHODS --------------------------------------------------------------
  protected logout(): void {
    this.authService
      .logout()
      .pipe(finalize(() => this.sessionService.clear()))
      .subscribe({
        next: () => this.router.navigateByUrl('/'),
        error: () => this.router.navigateByUrl('/'),
      });
  }
}
