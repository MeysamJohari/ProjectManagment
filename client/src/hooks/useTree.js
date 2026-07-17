import { useEffect, useCallback } from 'react';
import { api, ApiError } from '../api/client.js';
import { useAppStore } from '../store/useAppStore.js';

/** Deduplicate concurrent /tree fetches across all useTree() consumers. */
let treeFetchPromise = null;

export function useTree() {
  const tree = useAppStore((s) => s.tree);
  const loading = useAppStore((s) => s.treeLoading);
  const error = useAppStore((s) => s.treeError);
  const treeVersion = useAppStore((s) => s.treeVersion);

  const refresh = useCallback(async () => {
    if (treeFetchPromise) return treeFetchPromise;

    const startedVersion = useAppStore.getState().treeVersion;

    const { treeHasLoaded, setTreeState } = useAppStore.getState();
    if (!treeHasLoaded) setTreeState({ treeLoading: true, treeError: null });
    else setTreeState({ treeError: null });

    treeFetchPromise = (async () => {
      try {
        const data = await api.getTree();
        useAppStore.getState().setTreeState({
          tree: data.tree,
          treeHasLoaded: true,
          treeLoading: false,
          treeError: null,
        });
        return data;
      } catch (err) {
        useAppStore.getState().setTreeState({
          treeError: err,
          treeLoading: false,
        });
        throw err;
      } finally {
        treeFetchPromise = null;
        // bumpTree during this fetch → result may be stale; refetch for latest version.
        if (useAppStore.getState().treeVersion !== startedVersion) {
          refresh().catch(() => {
            /* error stored in Zustand */
          });
        }
      }
    })();

    return treeFetchPromise;
  }, []);

  useEffect(() => {
    refresh().catch(() => {
      /* error stored in Zustand */
    });
  }, [refresh, treeVersion]);

  return {
    tree,
    loading,
    error: error instanceof ApiError ? error : null,
    refresh,
  };
}
