import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-is-enabled-component',
  templateUrl: './is-enabled-component.html',
})
export class IsEnabledComponent {
  readonly isEnabled = input<boolean>(false);
}
