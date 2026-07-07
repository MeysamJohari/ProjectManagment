import { useState, useEffect, useCallback, useRef } from 'react';
import { api, ApiError } from '../api/client.js';

/**
 * Load + mutate a single item. Pass `path` = null to idle.
 * Ignores stale responses when the user switches tasks quickly.
 */
export function useItem(path) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(!!path);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (!path) {
      setItem(null);
      setLoading(false);
      return;
    }
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const data = await api.getItem(path);
      if (id === requestId.current) {
        setItem(data);
      }
    } catch (err) {
      if (id === requestId.current) {
        setError(err);
        setItem(null);
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
      }
    }
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(
    async ({ frontmatter, body }) => {
      const data = await api.createItem({ path, frontmatter, body });
      setItem(data);
      return data;
    },
    [path]
  );

  const remove = useCallback(async () => {
    await api.deleteItem(path);
    setItem(null);
  }, [path]);

  return {
    item,
    loading,
    error: error instanceof ApiError ? error : null,
    reload: load,
    save,
    remove,
    setItem,
  };
}
