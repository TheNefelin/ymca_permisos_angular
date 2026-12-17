import { Component, effect, input, output, signal, untracked } from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-input-search-component',
  templateUrl: './input-search-component.html',
})
export class InputSearchComponent {
  readonly value = input<string>('');
  readonly placeholder = input<string>('Buscar...');
  readonly maxlength = input<number>(255);

  protected readonly searchText = signal<string>('');

  /** Texto de búsqueda con debounce de 300 ms para no disparar una request por tecla. */
  readonly searchChange = outputFromObservable(
    toObservable(this.searchText).pipe(debounceTime(300), distinctUntilChanged()),
  );

  constructor() {
    // Sincroniza un valor externo (reset del padre) sin pisar lo que se está escribiendo.
    effect(() => {
      const value = this.value();
      if (value !== untracked(this.searchText)) this.searchText.set(value);
    });
  }

  protected onSearchInput(event: Event): void {
    this.searchText.set((event.target as HTMLInputElement).value);
  }
}
