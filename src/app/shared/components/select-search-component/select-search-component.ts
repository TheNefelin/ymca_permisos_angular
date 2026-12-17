import { Component, computed, effect, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { LoadingComponent } from '@shared/components/loading-component/loading-component';
import { SelectItemModel } from '@shared/models/select-item-model';

interface HighlightPart {
  text: string;
  marked: boolean;
}

let nextSelectId = 0;

@Component({
  imports: [LoadingComponent],
  selector: 'app-select-search-component',
  templateUrl: './select-search-component.html',
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class SelectSearchComponent {
  //-- INPUTS ---------------------------------------------------------------
  readonly items = input<SelectItemModel[]>([]);
  readonly selectedId = input<number | undefined>(undefined);
  readonly clearTrigger = input<number>(0);
  readonly placeholder = input<string>('Buscar...');
  readonly isLoading = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  //-- OUTPUTS --------------------------------------------------------------
  /** Emite el modelo completo; `null` al limpiar la selección. */
  readonly selectedItem = output<SelectItemModel | null>();
  /** Texto de búsqueda: el padre puede filtrar remoto (la API soporta `search`). */
  readonly searchChange = output<string>();

  //-- STATES ---------------------------------------------------------------
  protected readonly search = signal<string>('');
  protected readonly isOpen = signal<boolean>(false);
  protected readonly activeIndex = signal<number>(0);
  protected readonly listId = `select-search-list-${nextSelectId++}`;
  private readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  //-- COMPUTED -------------------------------------------------------------
  protected readonly selected = computed<SelectItemModel | undefined>(() =>
    this.items().find((item) => item.id === this.selectedId()),
  );

  /** Mientras escribe muestra el texto; si no, el label del seleccionado. */
  protected readonly displayValue = computed<string>(() =>
    this.search() || this.selected()?.label || '',
  );

  protected readonly filtered = computed<SelectItemModel[]>(() => {
    const term = this.normalize(this.search());
    if (!term) return this.items();
    return this.items().filter((item) =>
      this.normalize(`${item.label} ${item.hint ?? ''}`).includes(term),
    );
  });

  protected readonly activeId = computed<string | null>(() => {
    const item = this.filtered()[this.activeIndex()];
    return item ? this.optionId(item.id) : null;
  });

  //-- SERVICES -------------------------------------------------------------
  private readonly host = inject(ElementRef<HTMLElement>);

  constructor() {
    // clearTrigger reinicia la búsqueda y cierra la lista.
    effect(() => {
      if (this.clearTrigger() <= 0) return;
      this.search.set('');
      this.isOpen.set(false);
      this.activeIndex.set(0);
    });
  }

  //-- HANDLERS -------------------------------------------------------------
  protected onSearch(value: string): void {
    this.search.set(value);
    this.isOpen.set(true);
    this.activeIndex.set(0);
    this.searchChange.emit(value);
  }

  protected onFocus(): void {
    if (!this.disabled()) this.isOpen.set(true);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const list = this.filtered();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.isOpen.set(true);
        this.activeIndex.update((index) => Math.min(index + 1, Math.max(list.length - 1, 0)));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update((index) => Math.max(index - 1, 0));
        break;
      case 'Enter': {
        event.preventDefault();
        const item = list[this.activeIndex()];
        if (this.isOpen() && item) this.select(item);
        break;
      }
      case 'Escape':
        this.close();
        break;
    }
  }

  protected select(item: SelectItemModel): void {
    this.selectedItem.emit(item);
    this.close();
    this.inputRef()?.nativeElement.blur();
  }

  protected clear(): void {
    this.selectedItem.emit(null);
    this.search.set('');
    this.activeIndex.set(0);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.close();
  }

  protected optionId(id: number): string {
    return `${this.listId}-option-${id}`;
  }

  protected highlightParts(text: string): HighlightPart[] {
    const term = this.search().trim();
    if (!term) return [{ text, marked: false }];

    // Compara plegado (á = a) pero recorta el texto original: los índices coinciden 1:1.
    const foldedText = this.fold(text);
    const foldedTerm = this.fold(term);
    if (!foldedTerm) return [{ text, marked: false }];

    const parts: HighlightPart[] = [];
    let start = 0;
    let index = foldedText.indexOf(foldedTerm);

    while (index !== -1) {
      if (index > start) parts.push({ text: text.slice(start, index), marked: false });
      parts.push({ text: text.slice(index, index + foldedTerm.length), marked: true });
      start = index + foldedTerm.length;
      index = foldedText.indexOf(foldedTerm, start);
    }

    if (start < text.length) parts.push({ text: text.slice(start), marked: false });
    return parts.length > 0 ? parts : [{ text, marked: false }];
  }

  //-- METHODS --------------------------------------------------------------
  private close(): void {
    this.isOpen.set(false);
    this.search.set('');
  }

  private normalize(value: string): string {
    return this.fold(value).trim();
  }

  /** Pasa a minúsculas y quita acentos manteniendo un carácter por carácter original. */
  private fold(value: string): string {
    let result = '';
    for (let i = 0; i < value.length; i++) {
      const char = value[i];
      const lower = char.toLowerCase();
      // La ñ es una letra distinta de n en español: no se pliega.
      result += lower === 'ñ' ? 'ñ' : (char.normalize('NFD')[0] ?? char).toLowerCase();
    }
    return result;
  }
}
