import { Router } from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { computeStats } from '../lib/stats.js';
import { buildTree, walkTasks } from '../lib/tree.js';
import { clearItemLog, patchFrontmatter, readItem } from '../lib/files.js';
import { resolveDataPath, toRelPath } from '../lib/paths.js';
import { autoCommit } from '../lib/backup.js';

export const statsRouter = Router();

// ── GET /api/stats?days=30 | ?from=ISO&to=ISO ───────────────────────────────
statsRouter.get('/stats', async (req, res) => {
  try {
    const days = req.query.days ? Number(req.query.days) : undefined;
    const { from, to } = req.query;
    const stats = await computeStats({
      days: Number.isFinite(days) ? days : undefined,
      from: from || undefined,
      to: to || undefined,
    });
    res.json(stats);
  } catch (err) {
    console.error('[stats]', err);
    res.status(500).json({ error: 'Failed to compute stats', message: err.message });
  }
});

/**
 * POST /api/stats/reset
 * Body: { scope: 'task'|'project', path }
 * Permanently clears ## Log content (and drops is_current if clearing the focused task).
 */
statsRouter.post('/stats/reset', async (req, res) => {
  const { scope, path: targetPath } = req.body || {};
  if (!targetPath || (scope !== 'task' && scope !== 'project')) {
    return res.status(400).json({
      error: 'Invalid body',
      message: "Provide scope: 'task'|'project' and path.",
    });
  }

  try {
    const abs = resolveDataPath(targetPath);
    if (!existsSync(abs) && scope === 'task') {
      return res.status(404).json({ error: 'Not found', path: targetPath });
    }

    const { tree } = await buildTree();
    const cleared = [];
    let clearedCurrent = false;

    const clearOne = async (relPath) => {
      const item = await readItem(relPath);
      if (!item) return;
      if (item.frontmatter?.is_current) {
        await patchFrontmatter(relPath, { is_current: false });
        clearedCurrent = true;
      }
      const result = await clearItemLog(relPath);
      if (result) cleared.push(result);
    };

    if (scope === 'task') {
      await clearOne(targetPath);
    } else {
      const prefix = String(targetPath).replace(/\\/g, '/').replace(/\/$/, '');
      const tasks = walkTasks(tree, () => true).filter((n) => {
        const p = String(n.path).replace(/\\/g, '/');
        return p === prefix || p.startsWith(`${prefix}/`);
      });
      for (const n of tasks) {
        await clearOne(n.path);
      }
      // Also clear project manifest log if present.
      const projectFile = path.posix.join(prefix, '_project.md');
      try {
        resolveDataPath(projectFile);
        if (existsSync(resolveDataPath(projectFile))) {
          await clearOne(projectFile);
        }
      } catch {
        /* ignore */
      }
    }

    autoCommit(
      `stats reset (${scope}) ${toRelPath(abs)} — ${cleared.length} file(s)`
    );

    res.json({ ok: true, cleared, clearedCurrent, count: cleared.length });
  } catch (err) {
    if (err.code === 'E_ESCAPE') return res.status(400).json({ error: err.message });
    console.error('[stats:reset]', err);
    res.status(500).json({ error: 'Failed to reset stats', message: err.message });
  }
});
