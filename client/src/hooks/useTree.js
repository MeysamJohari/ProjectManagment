import { useState, useEffect, useCallback, useRef } from 'react';
import { api, ApiError } from '../api/client.js';
import { useAppStore } from '../store/useAppStore.js';

export function useTree() {
  const [tree, setTree] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const treeVersion = useAppStore((s) => s.treeVersion);
  const hasLoaded = useRef(false);

  const refresh = useCallback(async () => {
    if (!hasLoaded.current) setLoading(true);
    setError(null);
    try {
      const data = await api.getTree();
      setTree(data.tree);
      hasLoaded.current = true;
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh, treeVersion]);

  return { tree, loading, error: error instanceof ApiError ? error : null, refresh };
}
