import { Router } from 'express';
import { buildTree, walkTasks } from '../lib/tree.js';
import { readItem } from '../lib/files.js';
import { openSessionSince } from '../../shared/duration.js';

export const todayRouter = Router();

/** Whole-day difference between a YYYY-MM-DD due date and today (local). */
function dueDaysDiff(dueDate) {
  if (!dueDate) return null;
  const s = String(dueDate);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

todayRouter.get('/today', async (_req, res) => {
  try {
    const { tree } = await buildTree();

    const currentNodes = walkTasks(tree, (meta) => meta.is_current === true);
    const currentPaths = new Set(currentNodes.map((n) => n.path));
    const currents = [];
    for (const node of currentNodes) {
      const item = await readItem(node.path);
      currents.push({
        path: node.path,
        frontmatter: node.meta,
        since: openSessionSince(item?.body || ''),
      });
    }
    const current = currents[0] || null;

    const all = walkTasks(tree, () => true).filter((n) => !currentPaths.has(n.path));

    const overdue = [];
    const today = [];
    const upcoming = [];

    for (const n of all) {
      const meta = n.meta || {};
      if (meta.status === 'done') continue;
      const diff = dueDaysDiff(meta.due_date);
      const entry = { path: n.path, frontmatter: meta, dueDiff: diff };

      if (diff !== null && diff < 0) {
        overdue.push(entry);
      } else if (diff === 0 || meta.status === 'active' || meta.priority === 'today') {
        today.push(entry);
      } else if (diff !== null && diff >= 1 && diff <= 7) {
        upcoming.push(entry);
      }
    }

    const byDue = (a, b) => (a.dueDiff ?? 9999) - (b.dueDiff ?? 9999);
    overdue.sort(byDue);
    upcoming.sort(byDue);

    res.json({ current, currents, overdue, today, upcoming });
  } catch (err) {
    console.error('[today]', err);
    res.status(500).json({ error: 'Failed to build today', message: err.message });
  }
});
