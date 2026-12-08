import { TestBed } from '@angular/core/testing';

import { ItemType, SavedItem } from '../../../core/models/item.model';
import { ItemService } from '../../../core/services/item.service';
import { provideTestServices } from '../../../testing/test-providers';
import { ItemEditor } from './item-editor';

describe('ItemEditor', () => {
  const image = 'data:image/webp;base64,AAAA';

  const setup = (saveItem: ItemService['saveItem']) => {
    TestBed.configureTestingModule({ providers: [provideTestServices()] });
    TestBed.inject(ItemService).saveItem = saveItem;

    const fixture = TestBed.createComponent(ItemEditor);
    fixture.componentRef.setInput('type', 'gems');
    fixture.componentRef.setInput('knownNames', ["Cat's Eye"]);
    fixture.componentInstance.typedName.set(" cat's eye ");

    return fixture.componentInstance;
  };

  it('needs an image and saves under the name already in use', async () => {
    const saved: [ItemType, SavedItem][] = [];
    const component = setup(async (type, item) => void saved.push([type, item]));

    await component.save();
    expect(saved).toEqual([]);

    component.image.set(image);
    await component.save();
    expect(saved).toEqual([['gems', { name: "Cat's Eye", image }]]);
  });

  it('keeps the entry and shows an error when saving fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const component = setup(() => Promise.reject(new Error('offline')));
    component.image.set(image);
    await component.save();

    expect(component.error()).toContain('Failed to save');
    expect(component.image()).toBe(image);
    log.mockRestore();
  });
});
