import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InputLimitComponent } from './input-limit-component';

describe('InputLimitComponent', () => {
  let fixture: ComponentFixture<InputLimitComponent>;
  let component: InputLimitComponent;

  const limitInput = (): HTMLInputElement =>
    fixture.nativeElement.querySelector('input') as HTMLInputElement;

  const type = (value: string): void => {
    const input = limitInput();
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InputLimitComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InputLimitComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('se crea', () => {
    expect(component).toBeTruthy();
  });

  it('emite el límite saneado y acotado entre min y max', () => {
    const emitted: (number | null)[] = [];
    component.limitChange.subscribe((value) => emitted.push(value));

    type('12');
    type('0');
    type('999');
    type('');

    expect(emitted).toEqual([12, 1, 100, null]);
  });
});
