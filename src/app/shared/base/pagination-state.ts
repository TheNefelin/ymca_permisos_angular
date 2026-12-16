import { computed, signal } from '@angular/core';

/**
 * Estado de paginación reutilizable por composición:
 * la página lo instancia y lo pasa a sus recursos/consultas.
 */
export class PaginationState {
  readonly currentPage = signal(1);
  readonly limit = signal(10);
  readonly search = signal('');

  readonly payload = computed(() => ({
    page: this.currentPage(),
    limit: this.limit(),
    search: this.search(),
  }));

  nextPage(): void {
    this.currentPage.update((page) => page + 1);
  }

  prevPage(): void {
    if (this.currentPage() > 1) this.currentPage.update((page) => page - 1);
  }

  onFilterChange(filter: { search: string; limit: number }): void {
    this.search.set(filter.search);
    this.limit.set(filter.limit);
    this.currentPage.set(1);
  }
}
