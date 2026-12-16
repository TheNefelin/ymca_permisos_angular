import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthNavbarComponent } from '@layouts/auth-layout/components/auth-navbar-component/auth-navbar-component';
import { FooterComponent } from '@shared/components/footer-component/footer-component';

@Component({
  imports: [RouterOutlet, AuthNavbarComponent, FooterComponent],
  selector: 'app-auth-layout',
  templateUrl: './auth-layout.html',
})
export class AuthLayout {}
