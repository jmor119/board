export const colorSchemes = [
  { id: 'forest', name: 'Forest', description: 'The Board original' },
  { id: 'ocean', name: 'Ocean', description: 'Cool blues' },
  { id: 'lavender', name: 'Lavender', description: 'Soft purples' },
  { id: 'sunset', name: 'Sunset', description: 'Warm terracotta' },
] as const;

export type ColorScheme = (typeof colorSchemes)[number]['id'];
const storageKey = 'board-color-scheme';

function validScheme(value: string | null | undefined): ColorScheme {
  return colorSchemes.find((scheme) => scheme.id === value)?.id || 'forest';
}

export function initializeColorScheme() {
  let scheme: ColorScheme = 'forest';
  try {
    scheme = validScheme(localStorage.getItem(storageKey));
  } catch {
    // Appearance still works when browser storage is unavailable.
  }
  document.documentElement.dataset.colorScheme = scheme;
}

export function currentColorScheme(): ColorScheme {
  return validScheme(document.documentElement.dataset.colorScheme);
}

export function selectColorScheme(scheme: ColorScheme): boolean {
  document.documentElement.dataset.colorScheme = scheme;
  try {
    localStorage.setItem(storageKey, scheme);
    return true;
  } catch {
    return false;
  }
}
