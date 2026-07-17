import { useState, useEffect, useCallback } from 'react';
import { api, ApiError } from '../api/client.js';
import { useAppStore } from '../store/useAppStore.js';
import { normalizeCurrents } from '../lib/currents.js';

/** Deduplicate concurrent /current fetches across all useCurrent() consumers. */
let currentFetchPromise = null;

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
      setCurrents(normalizeCurrents(data));
    },
    [setCurrents]
  );

  const refresh = useCallback(async () => {
    if (currentFetchPromise) return currentFetchPromise;
    currentFetchPromise = (async () => {
      try {
        const data = await api.getCurrent();
        applyResponse(data);
        return data;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        currentFetchPromise = null;
      }
    })();
    return currentFetchPromise;
  }, [applyResponse]);

  useEffect(() => {
    refresh().catch(() => {
      /* error in local state */
    });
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
    clearFocus,
    switching,
    error: error instanceof ApiError ? error : null,
  };
}
