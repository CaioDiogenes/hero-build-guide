import { TestBed } from '@angular/core/testing';

import { Modal } from './modal';

describe('Modal', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
  });

  it('lets presses inside the popup focus its fields', () => {
    const fixture = TestBed.createComponent(Modal);
    fixture.detectChanges();

    const press = new Event('pointerdown', { bubbles: true, cancelable: true });
    fixture.nativeElement.querySelector('.modal__body').dispatchEvent(press);

    expect(press.defaultPrevented).toBe(false);
  });
});
