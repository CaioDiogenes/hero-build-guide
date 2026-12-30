import { ComponentFixture, TestBed } from '@angular/core/testing';

import { stubDialog } from '../../../testing/stub-dialog';
import { Modal } from './modal';

describe('Modal', () => {
  let fixture: ComponentFixture<Modal>;
  let dialog: HTMLDialogElement;
  let closed: () => void;

  beforeEach(() => {
    stubDialog();
    vi.useFakeTimers();
    closed = vi.fn();
    fixture = TestBed.createComponent(Modal);
    fixture.componentRef.setInput('heading', 'Edit Anna');
    fixture.componentInstance.closed.subscribe(closed);
    fixture.detectChanges();
    dialog = fixture.nativeElement.querySelector('dialog');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const press = (target: Element, type: string) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    target.dispatchEvent(event);

    return event;
  };

  it('lets presses inside the popup focus its fields', () => {
    const event = press(dialog.querySelector('.modal__body')!, 'pointerdown');

    expect(event.defaultPrevented).toBe(false);
  });

  it('closes from the close button, once, after the animation', async () => {
    expect(dialog.open).toBe(true);

    const button = dialog.querySelector<HTMLButtonElement>('.modal__close')!;
    button.click();
    button.click();
    expect(closed).not.toHaveBeenCalled();

    await vi.runAllTimersAsync();
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('stays open when closing is not confirmed', async () => {
    let allowed = false;
    fixture.componentRef.setInput('confirmClose', () => allowed);

    dialog.querySelector<HTMLButtonElement>('.modal__close')!.click();
    press(dialog, 'cancel');
    await vi.runAllTimersAsync();
    expect(closed).not.toHaveBeenCalled();

    allowed = true;
    press(dialog, 'cancel');
    await vi.runAllTimersAsync();
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape', async () => {
    press(dialog, 'cancel');
    await vi.runAllTimersAsync();

    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('closes on a backdrop click but not when the press started inside', async () => {
    press(dialog.querySelector('.modal__body')!, 'pointerdown');
    press(dialog, 'click');
    await vi.runAllTimersAsync();
    expect(closed).not.toHaveBeenCalled();

    press(dialog, 'pointerdown');
    press(dialog, 'click');
    await vi.runAllTimersAsync();
    expect(closed).toHaveBeenCalledTimes(1);
  });
});
