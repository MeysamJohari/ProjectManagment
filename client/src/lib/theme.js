const STORAGE_KEY = 'pm-theme';
const THEMES = ['light', 'dark'];

let currentTheme = 'light';
const listeners = new Set();

function readStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(stored) ? stored : 'light';
  } catch {
    return 'light';
  }
}

function applyTheme(theme) {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
}

/** Call once before React mount to avoid flash. */
export function initTheme() {
  applyTheme(readStoredTheme());
}

export function getTheme() {
  return currentTheme;
}

export function setTheme(theme) {
  const next = THEMES.includes(theme) ? theme : 'light';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore quota / private mode */
  }
  applyTheme(next);
  listeners.forEach((fn) => fn());
}

export function toggleTheme() {
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
