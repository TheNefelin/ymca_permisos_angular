import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavigateModel } from '@shared/models/navigate-model';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-main-sidebar-component',
  templateUrl: './main-sidebar-component.html',
  host: { class: 'drawer-side' },
})
export class MainSidebarComponent {
  readonly items = input<NavigateModel[]>([]);
}
