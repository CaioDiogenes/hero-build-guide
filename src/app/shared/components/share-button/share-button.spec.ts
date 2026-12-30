import { TestBed } from '@angular/core/testing';

import { ShareButton } from './share-button';

describe('ShareButton', () => {
  afterEach(() => vi.unstubAllGlobals());

  const press = async (navigator: object) => {
    vi.stubGlobal('navigator', navigator);
    const fixture = TestBed.createComponent(ShareButton);
    fixture.componentRef.setInput('title', 'Anna build');
    await fixture.whenStable();
    await fixture.componentInstance.share();
    await fixture.whenStable();

    return fixture.nativeElement as HTMLElement;
  };

  it('uses the share sheet of the device when there is one', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const element = await press({ share });

    expect(share).toHaveBeenCalledWith({ title: 'Anna build', url: expect.any(String) });
    expect(element.textContent).not.toContain('Link copied');
  });

  it('copies the link otherwise', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const element = await press({ clipboard: { writeText } });

    expect(writeText).toHaveBeenCalledWith(location.origin + location.pathname);
    expect(element.textContent).toContain('Link copied');
  });
});
