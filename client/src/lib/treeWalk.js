/** Walk the project tree and collect tasks, tags, and search hits. */

export function walkTreeNodes(nodes, visitor) {
  for (const n of nodes || []) {
    visitor(n);
    if (n.children?.length) walkTreeNodes(n.children, visitor);
  }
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

/** All project/inbox folder nodes (not nested task files). */
export function collectProjects(tree) {
  const out = [];
  walkTreeNodes(tree, (n) => {
    if (n.type === 'project' || n.type === 'inbox') {
      let taskCount = 0;
      let activeCount = 0;
      let doneCount = 0;
      const tasks = [];
      walkTreeNodes(n.children || [], (c) => {
        if (c.type === 'task') {
          taskCount += 1;
          const st = c.meta?.status;
          if (st === 'active') activeCount += 1;
          if (st === 'done') doneCount += 1;
          tasks.push(c);
        }
      });
      out.push({
        path: n.path,
        name: n.name,
        title: n.meta?.title || n.name,
        status: n.meta?.status,
        last_note: n.meta?.last_note || '',
        taskCount,
        activeCount,
        doneCount,
        tasks,
      });
    }
  });
  return out;
}

/**
 * Pick a focusable task under a project: preferred active → non-done → any.
 */
export function pickFocusTask(project) {
  const tasks = project?.tasks || [];
  if (!tasks.length) return null;
  const active = tasks.find((t) => t.meta?.status === 'active');
  if (active) return active;
  const open = tasks.find((t) => t.meta?.status !== 'done');
  if (open) return open;
  return tasks[0];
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

/** Unique tags across all tasks, sorted. */
export function collectAllTags(tree) {
  const set = new Set();
  for (const t of collectTasks(tree)) {
    for (const tag of t.tags) {
      if (tag) set.add(tag);
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'fa'));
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
