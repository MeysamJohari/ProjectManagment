import { Router } from 'express';
import { existsSync } from 'node:fs';
import { getTree, findCurrentTask, invalidateTreeCache } from '../lib/tree.js';
import { patchFrontmatter, appendToLog, readItem } from '../lib/files.js';
import { resolveDataPath, toRelPath } from '../lib/paths.js';
import { focusStartLine, focusStopLine } from '../lib/log.js';
import { autoCommit } from '../lib/backup.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const currentRouter = Router();

const STOP_NOTE_MIN = 10;

currentRouter.get(
  '/current',
  asyncHandler(async (_req, res) => {
    const { tree } = await getTree();
    const node = findCurrentTask(tree);
    if (!node) return res.json({ current: null });
    res.json({ current: { path: node.path, frontmatter: node.meta } });
  })
);

currentRouter.put(
  '/current',
  asyncHandler(async (req, res) => {
    const { path: targetPath, stop_note } = req.body || {};
    if (!targetPath) return res.status(400).json({ error: 'Missing "path" in body' });

    const targetAbs = resolveDataPath(targetPath);
    if (!existsSync(targetAbs)) {
      return res.status(404).json({ error: 'Not found', path: targetPath });
    }

    const { tree } = await getTree();
    const prevNode = findCurrentTask(tree);
    const previous = prevNode ? prevNode.path : null;

    if (previous && previous === targetPath) {
      const item = await readItem(targetPath);
      return res.json({
        previous,
        current: targetPath,
        currentFrontmatter: item?.frontmatter ?? prevNode.meta,
      });
    }

    if (previous) {
      if (!stop_note || String(stop_note).trim().length < STOP_NOTE_MIN) {
        return res.status(400).json({
          error: 'stop_note required',
          message: `Another task is current. Provide a stop_note of at least ${STOP_NOTE_MIN} characters.`,
          previous,
        });
      }
      await appendToLog(previous, [focusStopLine(stop_note)]);
      await patchFrontmatter(previous, { is_current: false });
    }

    const updated = await patchFrontmatter(targetPath, { is_current: true });
    await appendToLog(targetPath, [focusStartLine()]);

    invalidateTreeCache();
    autoCommit(`focus → ${toRelPath(targetAbs)}`, [targetAbs, previous ? resolveDataPath(previous) : null].filter(Boolean));

    res.json({
      previous,
      current: targetPath,
      currentFrontmatter: updated?.frontmatter ?? {},
    });
  })
);
