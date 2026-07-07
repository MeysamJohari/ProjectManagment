import { useCallback } from 'react';
import { api } from '../api/client.js';
import { useAppStore } from '../store/useAppStore.js';
import { useApiQuery } from './useApiQuery.js';

export function useTree() {
  const treeVersion = useAppStore((s) => s.treeVersion);

  const fetcher = useCallback(async () => {
    const data = await api.getTree();
    return data.tree;
  }, []);

  const { data: tree, loading, revalidating, error, refresh } = useApiQuery(fetcher, [treeVersion]);

  return { tree, loading, revalidating, error, refresh };
}
