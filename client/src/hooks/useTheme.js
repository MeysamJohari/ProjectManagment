import { useSyncExternalStore } from 'react';
import { getTheme, setTheme, subscribe, toggleTheme } from '../lib/theme.js';

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light');
  return { theme, setTheme, toggleTheme };
}
