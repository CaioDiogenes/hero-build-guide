import { TestBed } from '@angular/core/testing';

import { Chip } from './chip';

describe('Chip', () => {
  it('hides a broken icon and tries again when the icon changes', async () => {
    const fixture = TestBed.createComponent(Chip);
    const icon = () => fixture.nativeElement.querySelector('img') as HTMLImageElement | null;

    await fixture.whenStable();
    expect(icon()).toBeNull();

    fixture.componentRef.setInput('icon', 'data:,missing');
    await fixture.whenStable();
    icon()!.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(icon()).toBeNull();

    fixture.componentRef.setInput('icon', 'data:,uploaded');
    await fixture.whenStable();
    expect(icon()?.src).toBe('data:,uploaded');
  });
});
