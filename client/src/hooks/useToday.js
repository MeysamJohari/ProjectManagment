import { useCallback } from 'react';
import { api } from '../api/client.js';
import { useApiQuery } from './useApiQuery.js';

export function useToday() {
  const fetcher = useCallback(async () => api.getToday(), []);

  const { data, loading, error, refresh } = useApiQuery(fetcher, []);

  return {
    current: data?.current ?? null,
    tasks: data?.tasks ?? [],
    loading,
    error,
    refresh,
  };
}
