import { useEffect } from 'react';
import { useAppStore, getCurrentError } from '../store/useAppStore.js';

/** Call once at app root to load the current-focus banner. */
export function useCurrentInit() {
  const refreshCurrent = useAppStore((s) => s.refreshCurrent);
  useEffect(() => {
    refreshCurrent();
  }, [refreshCurrent]);
}

/**
 * Access focus-switch actions and state (no duplicate fetch — use useCurrentInit at root).
 */
export function useCurrent() {
  const switching = useAppStore((s) => s.switching);
  const switchFocus = useAppStore((s) => s.switchFocus);
  const currentError = useAppStore((s) => s.currentError);
  const refreshCurrent = useAppStore((s) => s.refreshCurrent);

  return {
    refresh: refreshCurrent,
    switchFocus,
    switching,
    error: getCurrentError(currentError),
  };
}
