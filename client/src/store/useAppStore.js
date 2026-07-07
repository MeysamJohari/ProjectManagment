import { create } from 'zustand';
import { api, ApiError } from '../api/client.js';

/**
 * Global app state (UI navigation + the current-focus banner).
 * Tree/item data lives in hooks; navigation + focus state belong here.
 */
export const useAppStore = create((set, get) => ({
  view: 'today',
  selectedPath: null,
  current: null,
  switching: false,
  currentError: null,
  toasts: [],
  treeVersion: 0,

  setView: (view) => set({ view }),
  select: (path) =>
    set(path ? { view: 'projects', selectedPath: path } : { selectedPath: null }),
  setCurrent: (current) => set({ current }),

  refreshCurrent: async () => {
    try {
      const data = await api.getCurrent();
      set({ current: data.current, currentError: null });
    } catch (err) {
      set({ currentError: err });
    }
  },

  switchFocus: async ({ path, stop_note }) => {
    set({ switching: true, currentError: null });
    try {
      const data = await api.setCurrent({ path, stop_note });
      const frontmatter = data.currentFrontmatter ?? {};
      set({
        current: { path: data.current, frontmatter },
        switching: false,
      });
      get().bumpTree();
      get().pushToast('success', 'تمرکز بروز شد.');
      return data;
    } catch (err) {
      set({ switching: false, currentError: err });
      get().pushToast('error', err.message || 'سوییچ تمرکز ناموفق بود.');
      throw err;
    }
  },

  pushToast: (type, message) => {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { id, type, message }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 3500);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  bumpTree: () => set((s) => ({ treeVersion: s.treeVersion + 1 })),
}));

/** Type-narrowed current error for hooks. */
export function getCurrentError(error) {
  return error instanceof ApiError ? error : null;
}
