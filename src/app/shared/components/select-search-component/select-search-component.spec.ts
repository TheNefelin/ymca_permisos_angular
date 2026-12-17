import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectItemModel } from '@shared/models/select-item-model';
import { SelectSearchComponent } from './select-search-component';

describe('SelectSearchComponent', () => {
  let fixture: ComponentFixture<SelectSearchComponent>;
  let component: SelectSearchComponent;

  const items: SelectItemModel[] = [
    { id: 1, label: 'Área Norte' },
    { id: 2, label: 'Oficina Central' },
    { id: 3, label: 'Bodega' },
  ];

  const searchInput = (): HTMLInputElement =>
    fixture.nativeElement.querySelector('input') as HTMLInputElement;

  const options = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('[role="option"]')) as HTMLElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectSearchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectSearchComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', items);
    await fixture.whenStable();
  });

  it('se crea', () => {
    expect(component).toBeTruthy();
  });

  it('filtra por búsqueda sin distinguir acentos', async () => {
    const input = searchInput();
    input.value = 'area';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(options().length).toBe(1);
    expect(options()[0].textContent?.replace(/\s+/g, ' ').trim()).toBe('Área Norte');
    expect(options()[0].querySelector('span.font-semibold')?.textContent).toBe('Área');
  });

  it('filtra y resalta sin distinguir acentos, diéresis ni mayúsculas', async () => {
    const cases = [
      { label: 'Peña', term: 'peña', matches: true },
      { label: 'Peña', term: 'pena', matches: false },
      { label: 'Güemes', term: 'guemes', matches: true },
      { label: 'Íñiguez', term: 'iñiguez', matches: true },
    ];

    for (const { label, term, matches } of cases) {
      fixture.componentRef.setInput('items', [{ id: 1, label }]);
      const input = searchInput();
      input.value = term;
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      await fixture.whenStable();

      if (!matches) {
        expect(options().length, term).toBe(0);
        continue;
      }

      expect(options().length, term).toBe(1);
      expect(options()[0].querySelector('span.font-semibold')?.textContent, term).toBe(label);
    }
  });

  it('emite el modelo completo al seleccionar', async () => {
    let emitted: SelectItemModel | null | undefined;
    component.selectedItem.subscribe((item) => (emitted = item));

    searchInput().dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    options()[0].click();
    fixture.detectChanges();

    expect(emitted).toEqual(items[0]);
  });

  it('emite null al limpiar la selección', async () => {
    fixture.componentRef.setInput('selectedId', 2);
    fixture.detectChanges();
    await fixture.whenStable();

    let emitted: SelectItemModel | null | undefined;
    component.selectedItem.subscribe((item) => (emitted = item));

    const clearButton = fixture.nativeElement.querySelector(
      '[aria-label="Limpiar selección"]',
    ) as HTMLButtonElement;
    clearButton.click();
    fixture.detectChanges();

    expect(emitted).toBeNull();
  });

  it('selecciona con Enter la opción activa', async () => {
    let emitted: SelectItemModel | null | undefined;
    component.selectedItem.subscribe((item) => (emitted = item));

    const input = searchInput();
    input.dispatchEvent(new Event('focus'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(emitted).toEqual(items[1]);
  });
});
