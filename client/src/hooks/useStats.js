import { useState, useEffect, useCallback } from 'react';
import { api, ApiError } from '../api/client.js';

/** Load performance/time analytics for a rolling window of `days`. */
export function useStats(days = 30) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const d = await api.getStats({ days });
      setData(d);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    stats: data,
    loading,
    error: error instanceof ApiError ? error : null,
    refresh,
  };
}
