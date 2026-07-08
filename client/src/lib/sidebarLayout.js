/** Sidebar width as viewport share (not pixel-resizable). */
export const SIDEBAR_DESKTOP_VW = 21;
export const SIDEBAR_MOBILE_VW = 80;
/** Collapsed desktop rail width (icon-only). */
export const SIDEBAR_COLLAPSED_PX = 72;

/** Expand a path and every ancestor folder (for tree open state). */
export function ancestorPaths(path) {
  if (!path) return [];
  const parts = String(path).split('/').filter(Boolean);
  const out = [];
  for (let i = 0; i < parts.length; i += 1) {
    out.push(parts.slice(0, i + 1).join('/'));
  }
  return out;
}
