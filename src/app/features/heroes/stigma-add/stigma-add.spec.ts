import { TestBed } from '@angular/core/testing';

import { Stigma } from '../../../core/models/stigma.model';
import { StigmaService } from '../../../core/services/stigma.service';
import { provideTestServices } from '../../../testing/test-providers';
import { StigmaAdd } from './stigma-add';

describe('StigmaAdd', () => {
  const setup = (saveStigma: StigmaService['saveStigma']) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestServices(),
        { provide: StigmaService, useValue: { stigmata: () => [], saveStigma } },
      ],
    });

    const fixture = TestBed.createComponent(StigmaAdd);
    fixture.componentRef.setInput('knownNames', ['Blood Pact']);
    fixture.componentInstance.name.set(' blood pact ');

    return fixture.componentInstance;
  };

  it('saves the image under the name already in use', async () => {
    const saved: Stigma[] = [];
    const component = setup(async (stigma) => void saved.push(stigma));

    await component.save();
    expect(saved).toEqual([]);

    component.image.set('data:image/webp;base64,AAAA');
    await component.save();
    expect(saved).toEqual([{ name: 'Blood Pact', image: 'data:image/webp;base64,AAAA' }]);
  });

  it('keeps the entry and shows an error when saving fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const component = setup(() => Promise.reject(new Error('offline')));
    component.image.set('data:image/webp;base64,AAAA');
    await component.save();

    expect(component.failed()).toBe(true);
    expect(component.image()).toBeDefined();
    log.mockRestore();
  });
});
