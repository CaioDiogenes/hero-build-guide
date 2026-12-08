import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TagListInput } from './tag-list-input';

describe('TagListInput', () => {
  let fixture: ComponentFixture<TagListInput>;
  let element: HTMLElement;
  let changes: string[][];

  beforeEach(async () => {
    changes = [];
    fixture = TestBed.createComponent(TagListInput);
    fixture.componentRef.setInput('options', ['Ruby', 'Topaz', 'Pearl']);
    fixture.componentInstance.writeValue(['Ruby']);
    fixture.componentInstance.registerOnChange((value) => changes.push(value));
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  const type = async (text: string) => {
    const field = element.querySelector('input')!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  const pressEnter = async () => {
    const press = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    element.querySelector('input')!.dispatchEvent(press);
    await fixture.whenStable();

    return press;
  };

  const suggestions = () =>
    [...element.querySelectorAll('li button')].map((option) => option.textContent!.trim());

  it('suggests unused options that match the text and adds the clicked one', async () => {
    element.querySelector('input')!.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    expect(suggestions()).toEqual(['Topaz', 'Pearl']);

    await type('top');
    expect(suggestions()).toEqual(['Topaz']);

    element.querySelector<HTMLButtonElement>('li button')!.click();
    await fixture.whenStable();

    expect(changes).toEqual([['Ruby', 'Topaz']]);
    expect(suggestions()).toEqual([]);
    expect(element.querySelector('input')!.value).toBe('');
  });

  it('accepts new text with Enter without submitting the form', async () => {
    await type('  Onyx ');
    const press = await pressEnter();

    expect(press.defaultPrevented).toBe(true);
    expect(changes).toEqual([['Ruby', 'Onyx']]);
  });

  it('ignores duplicates and empty text', async () => {
    await type('Ruby');
    await pressEnter();
    await pressEnter();

    expect(changes).toEqual([]);
    expect(element.querySelector('input')!.value).toBe('');
  });

  it('removes a tag', async () => {
    element.querySelector<HTMLButtonElement>('[aria-label="Remove Ruby"]')!.click();

    expect(changes).toEqual([[]]);
  });
});
