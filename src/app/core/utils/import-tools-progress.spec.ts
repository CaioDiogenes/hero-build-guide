import { importToolsProgress } from './import-tools-progress';

describe('importToolsProgress', () => {
  const read = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null');
  const open = (progress: unknown) => {
    location.hash = `tools-progress=${encodeURIComponent(JSON.stringify(progress))}`;
    importToolsProgress();
  };

  beforeEach(() => localStorage.clear());

  it('imports progress and cleans the address', () => {
    open({
      awakening: { heroes: { wadjet: { from: 2, to: 5, same: 3 } }, other: 4 },
      equipment: { weapons: { 'Pit Spear': { from: 3, to: 20 } }, evil: 50, divine: 0 },
    });

    expect(read('hbg-tools-awakening')).toEqual({
      heroes: { wadjet: { from: 2, to: 5, same: 3 } },
      other: 4,
    });
    expect(read('hbg-tools-equipment').weapons['Pit Spear']).toEqual({ from: 3, to: 20 });
    expect(location.hash).toBe('');
  });

  it('keeps progress already entered here and imports only once', () => {
    localStorage.setItem(
      'hbg-tools-awakening',
      JSON.stringify({ heroes: { wadjet: { from: 7, to: 8, same: 1 } }, other: 9 }),
    );
    open({ awakening: { heroes: { wadjet: { from: 2, to: 5, same: 3 } }, other: 4 } });
    open({ awakening: { heroes: { toko: { from: 2, to: 5, same: 3 } } } });

    expect(read('hbg-tools-awakening')).toEqual({
      heroes: { wadjet: { from: 7, to: 8, same: 1 } },
      other: 9,
    });
  });

  it('drops impossible values', () => {
    open({
      awakening: { heroes: { wadjet: { from: 'x', to: 5, same: 0 } }, other: -1 },
      equipment: { weapons: { 'Pit Spear': { from: 1, to: 1e9 } }, evil: 'a' },
    });

    expect(read('hbg-tools-awakening')).toEqual({ heroes: {}, other: 0 });
    expect(read('hbg-tools-equipment')).toEqual({ weapons: {}, evil: 0, divine: 0 });
  });
});
