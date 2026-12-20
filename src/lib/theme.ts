import { useSyncExternalStore } from 'react';

/**
 * Light / dark theme of the redesigned pages. Light by default; the student's choice is remembered on this device.
 * The class `brand-dark` on <body> only has an effect together with `brand` (see src/styles/brand.css), so admin,
 * commercial, the landing pages and the pages not yet redesigned stay light.
 */
export type Theme = 'light' | 'dark';
const KEY = 'bclt_theme';
const listeners = new Set<() => void>();

export function getTheme(): Theme {
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

/** Puts the saved theme on <body>; called once at startup, before the first render, so there is no flash. */
export function applyTheme() {
  document.body.classList.toggle('brand-dark', getTheme() === 'dark');
}

export function setTheme(theme: Theme) {
  try { localStorage.setItem(KEY, theme); } catch { /* private mode: the choice lasts for this page only */ }
  applyTheme();
  listeners.forEach(l => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the theme
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { applyTheme(); listener(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage); };
}

export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light' as Theme);
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')];
}
