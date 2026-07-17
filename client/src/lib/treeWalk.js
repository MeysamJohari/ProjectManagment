/** Walk the project tree and collect tasks, tags, and search hits. */

export function walkTreeNodes(nodes, visitor) {
  for (const n of nodes || []) {
    visitor(n);
    if (n.children?.length) walkTreeNodes(n.children, visitor);
  }
}

/** Display label for a tree node (inbox / project / task). */
export function nodeLabel(node) {
  if (!node) return '';
  if (node.type === 'inbox') return 'صندوق ورودی';
  return node.meta?.title || node.name;
}

/**
 * First path segment = root project folder (or inbox).
 * Returns { rootPath, rootTitle } using top-level tree node meta when available.
 */
export function resolveRootProject(taskPath, tree) {
  const parts = String(taskPath || '')
    .replace(/\\/g, '/')
    .split('/')
    .filter(Boolean);
  const rootPath = parts[0] || '_inbox';
  let rootTitle = rootPath === '_inbox' ? 'صندوق ورودی' : rootPath;
  if (tree?.length) {
    const root = tree.find((n) => n.path === rootPath || n.path === `${rootPath}`);
    if (root) rootTitle = root.meta?.title || root.name || rootTitle;
    if (root?.type === 'inbox') rootTitle = 'صندوق ورودی';
  }
  return { rootPath, rootTitle };
}

/** All task nodes flattened (richer fields for Tasks catalog / palette). */
export function collectTasks(tree) {
  const out = [];
  walkTreeNodes(tree, (n) => {
    if (n.type === 'task') {
      const { rootPath, rootTitle } = resolveRootProject(n.path, tree);
      out.push({
        path: n.path,
        title: n.meta?.title || n.name,
        status: n.meta?.status,
        priority: n.meta?.priority,
        tags: Array.isArray(n.meta?.tags) ? n.meta.tags : [],
        is_current: n.meta?.is_current,
        created_at: n.meta?.created_at || '',
        due_date: n.meta?.due_date || '',
        last_note: n.meta?.last_note || '',
        estimate_minutes: n.meta?.estimate_minutes,
        rootPath,
        rootTitle,
      });
    }
  });
  return out;
}

/** Unique tags from a flat task list, sorted. */
export function collectTagsFromTasks(tasks) {
  const set = new Set();
  for (const t of tasks || []) {
    for (const tag of t.tags || []) {
      if (tag) set.add(tag);
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'fa'));
}

/** Unique tags across all tasks in a tree, sorted. */
export function collectAllTags(tree) {
  return collectTagsFromTasks(collectTasks(tree));
}

/** Filter tree nodes by tag (returns shallow copy with filtered children). */
export function filterTreeByTag(nodes, tag) {
  if (!tag) return nodes;
  return (nodes || [])
    .map((n) => {
      if (n.type === 'task') {
        const tags = Array.isArray(n.meta?.tags) ? n.meta.tags : [];
        return tags.includes(tag) ? n : null;
      }
      const children = filterTreeByTag(n.children, tag);
      if (children.length === 0 && n.type !== 'inbox') return null;
      return { ...n, children };
    })
    .filter(Boolean);
}

/** Search tasks by query (title, path, tags). */
export function searchTasks(tasks, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return tasks.slice(0, 20);
  return tasks
    .filter((t) => {
      const hay = [t.title, t.path, t.rootTitle, ...(t.tags || [])].join(' ').toLowerCase();
      return hay.includes(q);
    })
    .slice(0, 20);
}
