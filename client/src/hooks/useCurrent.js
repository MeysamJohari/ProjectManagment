import { useState, useEffect, useCallback } from 'react';
import { api, ApiError } from '../api/client.js';
import { useAppStore } from '../store/useAppStore.js';

/**
 * Tracks concurrent current-focus tasks (up to 4) and keeps the store banner in sync.
 * `addFocus` is additive; `clearFocus` ends one path without touching the others.
 */
export function useCurrent() {
  const [error, setError] = useState(null);
  const [switching, setSwitching] = useState(false);
  const setCurrents = useAppStore((s) => s.setCurrents);
  const pushToast = useAppStore((s) => s.pushToast);

  const applyResponse = useCallback(
    (data) => {
      const list = Array.isArray(data?.currents)
        ? data.currents
        : data?.current
          ? [data.current]
          : [];
      setCurrents(list);
    },
    [setCurrents]
  );

  const refresh = useCallback(async () => {
    try {
      const data = await api.getCurrent();
      applyResponse(data);
    } catch (err) {
      setError(err);
    }
  }, [applyResponse]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addFocus = useCallback(
    async ({ path }) => {
      setSwitching(true);
      setError(null);
      const hadFocus = useAppStore.getState().currents.length > 0;
      try {
        const data = await api.setCurrent({ path });
        applyResponse(data);
        useAppStore.getState().bumpTree();
        pushToast('success', hadFocus ? 'تمرکز اضافه شد.' : 'تمرکز تنظیم شد.');
        return data;
      } catch (err) {
        setError(err);
        pushToast('error', err.message || 'افزودن تمرکز ناموفق بود.');
        throw err;
      } finally {
        setSwitching(false);
      }
    },
    [applyResponse, pushToast]
  );

  /** @deprecated Alias for addFocus (additive multi-focus). */
  const switchFocus = addFocus;

  const clearFocus = useCallback(
    async ({ path, stop_note, work, status, skip_log } = {}) => {
      setSwitching(true);
      setError(null);
      try {
        const data = await api.clearCurrent({ path, stop_note, work, status, skip_log });
        applyResponse(data);
        useAppStore.getState().bumpTree();
        pushToast('success', skip_log ? 'تمرکز بدون ثبت بسته شد.' : 'تمرکز پایان یافت.');
        return data;
      } catch (err) {
        setError(err);
        pushToast('error', err.message || 'پایان تمرکز ناموفق بود.');
        throw err;
      } finally {
        setSwitching(false);
      }
    },
    [applyResponse, pushToast]
  );

  return {
    refresh,
    addFocus,
    switchFocus,
    clearFocus,
    switching,
    error: error instanceof ApiError ? error : null,
  };
}
