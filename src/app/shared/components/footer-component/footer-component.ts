import { Component } from '@angular/core';
import { environment } from '@environments/environment';

@Component({
  imports: [],
  selector: 'app-footer-component',
  templateUrl: './footer-component.html',
})
export class FooterComponent {
  protected readonly getYear = new Date().getFullYear();
  protected readonly version = environment.version;
}
