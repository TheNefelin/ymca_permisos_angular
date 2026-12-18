import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RadioBooleanComponent } from './radio-boolean-component';

describe('RadioBooleanComponent', () => {
  let fixture: ComponentFixture<RadioBooleanComponent>;
  let component: RadioBooleanComponent;

  const radios = (): HTMLInputElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input[type="radio"]')) as HTMLInputElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioBooleanComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RadioBooleanComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('trueLabel', 'Sí');
    fixture.componentRef.setInput('falseLabel', 'No');
    await fixture.whenStable();
  });

  it('se crea', () => {
    expect(component).toBeTruthy();
  });

  it('emite el valor elegido', () => {
    const emitted: boolean[] = [];
    component.valueChange.subscribe((value) => emitted.push(value));

    radios()[0].click();
    radios()[1].click();

    expect(emitted).toEqual([true, false]);
  });

  it('refleja el valor recibido', async () => {
    fixture.componentRef.setInput('value', true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(radios()[0].checked).toBe(true);
    expect(radios()[1].checked).toBe(false);
  });
});
