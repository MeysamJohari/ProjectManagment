import { create } from 'zustand';
import { ancestorPaths } from '../lib/sidebarLayout.js';

const COLLAPSE_KEY = 'pm-sidebar-collapsed';

function loadCollapsed() {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistCollapsed(v) {
  try {
    localStorage.setItem(COLLAPSE_KEY, v ? '1' : '0');
  } catch {
    /* storage may be unavailable */
  }
}

/**
 * Global app state (UI navigation + current-focus banner).
 * Tree/item data lives in the hooks (with their own local cache), but
 * navigation + the persistent "currently working on" banner belong here so
 * they survive view switches. `currents` holds up to 4 focused tasks.
 */
export const useAppStore = create((set, get) => ({
  view: 'today', // 'today' | 'projects'
  selectedPath: null, // currently open item in the detail panel
  currents: [], // up to 4 × { path, frontmatter, since } — is_current tasks
  current: null, // currents[0] | null — backward-compat primary focus
  toasts: [], // [{ id, type, message }]
  treeVersion: 0,
  expandedTreePaths: ['_inbox'],
  sidebarOpen: false,
  sidebarCollapsed: loadCollapsed(), // desktop rail collapse
  paletteOpen: false, // command palette (Ctrl+K)

  setView: (view) => set({ view }),
  select: (path) => {
    if (path) {
      get().expandTreePaths(ancestorPaths(path));
    }
    set(path ? { view: 'projects', selectedPath: path, sidebarOpen: false } : { selectedPath: null });
  },
  setCurrents: (currents) => {
    const list = Array.isArray(currents) ? currents : [];
    set({ currents: list, current: list[0] || null });
  },
  /** @deprecated Prefer setCurrents — kept for call sites that still pass a single current. */
  setCurrent: (current) => {
    if (!current) set({ currents: [], current: null });
    else set({ currents: [current], current });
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

  toggleTreeExpanded: (path) =>
    set((s) => {
      const next = new Set(s.expandedTreePaths);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return { expandedTreePaths: [...next] };
    }),

  expandTreePaths: (paths) =>
    set((s) => {
      const next = new Set(s.expandedTreePaths);
      paths.forEach((p) => {
        if (p) next.add(p);
      });
      if (next.size === s.expandedTreePaths.length) return s;
      return { expandedTreePaths: [...next] };
    }),

  openSidebar: () => set({ sidebarOpen: true }),
  closeSidebar: () => set({ sidebarOpen: false }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  setSidebarCollapsed: (v) => {
    persistCollapsed(v);
    set({ sidebarCollapsed: v });
  },
  toggleSidebarCollapsed: () =>
    set((s) => {
      const next = !s.sidebarCollapsed;
      persistCollapsed(next);
      return { sidebarCollapsed: next };
    }),

  openPalette: () => set({ paletteOpen: true }),
  closePalette: () => set({ paletteOpen: false }),
  togglePalette: () => set((s) => ({ paletteOpen: !s.paletteOpen })),
}));
