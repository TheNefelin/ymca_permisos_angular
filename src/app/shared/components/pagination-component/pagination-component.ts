import { Component, input, output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-pagination-component',
  templateUrl: './pagination-component.html',
})
export class PaginationComponent {
  readonly currentPage = input<number>(0);
  readonly totalPages = input<number>(0);
  protected readonly prevPage = output<void>();
  protected readonly nextPage = output<void>();
}
