import { useSyncExternalStore } from 'react';

export type SiteTheme = 'light' | 'dark';
const storageKey = 'hof-theme-v1';
const changeEvent = 'hof:theme-change';

function applyTheme(theme: SiteTheme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#131516' : '#ffffff');
}

export function initializeSiteTheme() {
  let theme: SiteTheme = 'light';
  try { if (localStorage.getItem(storageKey) === 'dark') theme = 'dark'; } catch { /* The control still works when storage is unavailable. */ }
  applyTheme(theme);
}

export function setSiteTheme(theme: SiteTheme) {
  applyTheme(theme);
  try { localStorage.setItem(storageKey, theme); } catch { /* Keep the current visit usable without storage. */ }
  window.dispatchEvent(new Event(changeEvent));
}

const subscribe = (notify: () => void) => {
  const syncTab = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return;
    applyTheme(event.newValue === 'dark' ? 'dark' : 'light');
    notify();
  };
  window.addEventListener(changeEvent, notify);
  window.addEventListener('storage', syncTab);
  return () => {
    window.removeEventListener(changeEvent, notify);
    window.removeEventListener('storage', syncTab);
  };
};
const snapshot = (): SiteTheme => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
export const useSiteTheme = () => useSyncExternalStore(subscribe, snapshot, (): SiteTheme => 'light');
