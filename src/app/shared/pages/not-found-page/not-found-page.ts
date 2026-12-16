import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonComponent } from '@shared/components/button-component/button-component';
import { ROUTES } from '@shared/constants/routes-constant';

@Component({
  imports: [ButtonComponent],
  selector: 'app-not-found-page',
  templateUrl: './not-found-page.html',
})
export class NotFoundPage {
  private router = inject(Router);
  private location = inject(Location);
  
  protected navigateBack(): void {
    this.location.back();
  }

  protected navigateToLogin(): void {
    this.router.navigate([ROUTES.LOGIN]);
  }
}
