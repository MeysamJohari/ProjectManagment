import { Router } from 'express';
import { existsSync } from 'node:fs';
import { buildTree, walkTasks } from '../lib/tree.js';
import { patchFrontmatter, appendToLog, readItem } from '../lib/files.js';
import { resolveDataPath, toRelPath } from '../lib/paths.js';
import { focusStartLine, focusStopLine, workEntryLine, statusChangeLine } from '../lib/log.js';
import { openSessionSince } from '../../shared/duration.js';
import { autoCommit } from '../lib/backup.js';

export const currentRouter = Router();

const STOP_NOTE_MIN = 10;

// ── GET /api/current ────────────────────────────────────────────────────
currentRouter.get('/current', async (_req, res) => {
  try {
    const { tree } = await buildTree();
    const node = walkTasks(tree, (meta) => meta.is_current === true)[0] || null;
    if (!node) return res.json({ current: null });
    const item = await readItem(node.path);
    res.json({
      current: {
        path: node.path,
        frontmatter: node.meta,
        since: openSessionSince(item?.body || ''),
      },
    });
  } catch (err) {
    console.error('[current:get]', err);
    res.status(500).json({ error: 'Failed to get current', message: err.message });
  }
});

// ── PUT /api/current ────────────────────────────────────────────────────
// Body: { path?, stop_note?, work?, status?, skip_log? }
// path omitted/null → clear focus (stop_note required unless skip_log).
// path set → switch focus (stop_note required when another task is current).
currentRouter.put('/current', async (req, res) => {
  const { path: targetPath, stop_note, work, status, skip_log } = req.body || {};

  try {
    const { tree } = await buildTree();
    const prevNode = walkTasks(tree, (meta) => meta.is_current === true)[0] || null;
    const previous = prevNode ? prevNode.path : null;

    // ── Clear focus (no new target) ─────────────────────────────────────
    if (!targetPath) {
      if (!previous) {
        return res.json({ previous: null, current: null });
      }

      if (skip_log) {
        await patchFrontmatter(previous, { is_current: false });
        autoCommit(`focus cleared without log (${toRelPath(resolveDataPath(previous))})`);
        return res.json({ previous, current: null, skippedLog: true });
      }

      if (!stop_note || String(stop_note).trim().length < STOP_NOTE_MIN) {
        return res.status(400).json({
          error: 'stop_note required',
          message: `Provide a stop_note of at least ${STOP_NOTE_MIN} characters to end focus.`,
          previous,
        });
      }

      const lines = [focusStopLine(stop_note)];
      const workTitle = String(work?.title ?? '').trim();
      if (workTitle.length >= 3) {
        lines.unshift(
          workEntryLine({
            title: workTitle,
            description: String(work?.description ?? '').trim(),
            link: work?.link,
          })
        );
      }
      await appendToLog(previous, lines);

      if (status) {
        const item = await readItem(previous);
        const oldStatus = item?.frontmatter?.status;
        if (oldStatus && oldStatus !== status) {
          const patch = { status };
          if (status === 'done') patch.completed_at = new Date().toISOString();
          else if (oldStatus === 'done') patch.completed_at = null;
          await patchFrontmatter(previous, patch);
          await appendToLog(previous, [statusChangeLine(oldStatus, status)]);
        } else if (!oldStatus) {
          const patch = { status };
          if (status === 'done') patch.completed_at = new Date().toISOString();
          await patchFrontmatter(previous, patch);
        }
      }

      await patchFrontmatter(previous, { is_current: false });
      autoCommit(`focus cleared (${toRelPath(resolveDataPath(previous))})`);
      return res.json({ previous, current: null });
    }

    // ── Switch focus to targetPath ──────────────────────────────────────
    const targetAbs = resolveDataPath(targetPath);
    if (!existsSync(targetAbs)) {
      return res.status(404).json({ error: 'Not found', path: targetPath });
    }

    if (previous && previous === targetPath) {
      return res.json({ previous, current: targetPath });
    }

    // If something else is focused, a stop_note is mandatory.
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

    await patchFrontmatter(targetPath, { is_current: true });
    await appendToLog(targetPath, [focusStartLine()]);

    autoCommit(`focus → ${toRelPath(targetAbs)}`);
    res.json({ previous, current: targetPath });
  } catch (err) {
    if (err.code === 'E_ESCAPE') return res.status(400).json({ error: err.message });
    console.error('[current:put]', err);
    res.status(500).json({ error: 'Failed to set current', message: err.message });
  }
});
