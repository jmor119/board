import { describe, it, expect, vi } from 'vitest';
import {
  initializeColorScheme,
  currentColorScheme,
  selectColorScheme,
} from '../../src/color-scheme';

describe('appearance preferences', () => {
  it('starts with Forest when there is no saved preference', () => {
    initializeColorScheme();
    expect(currentColorScheme()).toBe('forest');
  });

  it.each(['forest', 'ocean', 'lavender', 'sunset'] as const)(
    'restores %s after a fresh page load',
    (scheme) => {
      expect(selectColorScheme(scheme)).toBe(true);
      delete document.documentElement.dataset.colorScheme;
      initializeColorScheme();
      expect(currentColorScheme()).toBe(scheme);
    },
  );

  it('recovers from an invalid stored preference', () => {
    localStorage.setItem('board-color-scheme', 'unknown-palette');
    initializeColorScheme();
    expect(currentColorScheme()).toBe('forest');
  });

  it('still opens when the browser denies storage access', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Denied');
    });
    expect(() => initializeColorScheme()).not.toThrow();
    expect(currentColorScheme()).toBe('forest');
  });

  it('applies the palette and reports failure when storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });
    expect(selectColorScheme('ocean')).toBe(false);
    expect(currentColorScheme()).toBe('ocean');
  });
});
