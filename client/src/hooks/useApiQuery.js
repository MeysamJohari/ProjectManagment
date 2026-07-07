import { useState, useEffect, useCallback } from 'react';
import { ApiError } from '../api/client.js';

/**
 * Shared data-fetch hook with stale-while-revalidate support.
 * `loading` is true only on the first fetch; later refreshes set `revalidating`.
 */
export function useApiQuery(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revalidating, setRevalidating] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(
    async ({ background } = {}) => {
      const isBackground = background ?? data !== null;
      if (!isBackground) setLoading(true);
      else setRevalidating(true);
      setError(null);
      try {
        const result = await fetcher();
        setData(result);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
        setRevalidating(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps passed explicitly
    [fetcher, ...deps]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    data,
    loading: loading && data === null,
    revalidating,
    error: error instanceof ApiError ? error : null,
    refresh,
  };
}
