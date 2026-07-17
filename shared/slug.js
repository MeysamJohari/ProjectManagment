/**
 * Slugify a label for filenames / folder names.
 * @param {string} text
 * @param {{ emptyFallback?: string, prefix?: string }} [opts]
 */
export function slugify(text, { emptyFallback, prefix } = {}) {
  const slug = String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[\u0600-\u06FF\s]+/g, '-')
    .replace(/[^\w-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (slug && slug !== 'task') return slug;
  if (emptyFallback) return emptyFallback;
  const stamp = `task-${Date.now()}`;
  return prefix ? `${prefix}-${stamp}` : stamp;
}

/** Folder-name slug; empty → project-{timestamp}. */
export function slugifyFolderName(text) {
  const slug = String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[\u0600-\u06FF\s]+/g, '-')
    .replace(/[^\w-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || `project-${Date.now()}`;
}
