import { Router } from 'express';
import { existsSync } from 'node:fs';
import { buildTree, walkTasks } from '../lib/tree.js';
import { patchFrontmatter, appendToLog, readItem } from '../lib/files.js';
import { resolveDataPath, toRelPath } from '../lib/paths.js';
import { focusStartLine, focusStopLine, workEntryLine, statusChangeLine } from '../lib/log.js';
import { openSessionSince } from '../../shared/duration.js';
import { MAX_CURRENT_FOCUS, FOCUS_LIMIT_MESSAGE_FA } from '../../shared/focus.js';
import { autoCommit } from '../lib/backup.js';

export const currentRouter = Router();

const STOP_NOTE_MIN = 10;

/** Build a current-focus payload with open-session `since`. */
async function toCurrentEntry(node) {
  const item = await readItem(node.path);
  return {
    path: node.path,
    frontmatter: node.meta,
    since: openSessionSince(item?.body || ''),
  };
}

async function listCurrents(tree) {
  const nodes = walkTasks(tree, (meta) => meta.is_current === true);
  const entries = [];
  for (const node of nodes) {
    entries.push(await toCurrentEntry(node));
  }
  return entries;
}

function currentsResponse(currents) {
  return {
    currents,
    // Backward-compat: first focused task (or null).
    current: currents[0] || null,
  };
}

async function clearOneFocus(previous, { stop_note, work, status, skip_log }) {
  if (skip_log) {
    await appendToLog(previous, [focusStopLine('')]);
    await patchFrontmatter(previous, { is_current: false });
    autoCommit(`focus cleared without log (${toRelPath(resolveDataPath(previous))})`);
    return { skippedLog: true };
  }

  if (!stop_note || String(stop_note).trim().length < STOP_NOTE_MIN) {
    const err = new Error(
      `Provide a stop_note of at least ${STOP_NOTE_MIN} characters to end focus.`
    );
    err.code = 'E_STOP_NOTE';
    err.previous = previous;
    throw err;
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
  return { skippedLog: false };
}

// ── GET /api/current ────────────────────────────────────────────────────
currentRouter.get('/current', async (_req, res) => {
  try {
    const { tree } = await buildTree();
    const currents = await listCurrents(tree);
    res.json(currentsResponse(currents));
  } catch (err) {
    console.error('[current:get]', err);
    res.status(500).json({ error: 'Failed to get current', message: err.message });
  }
});

// ── PUT /api/current ────────────────────────────────────────────────────
// Body: { path?, clear?, stop_note?, work?, status?, skip_log? }
//
// Add focus:   { path } — additive; does not stop other focuses.
//              Rejects with 400 if already at MAX_CURRENT_FOCUS.
// Clear focus: { clear: true, path } preferred; legacy omit path when only one focused.
//              stop_note required unless skip_log.
currentRouter.put('/current', async (req, res) => {
  const { path: targetPath, clear, stop_note, work, status, skip_log } = req.body || {};

  try {
    const { tree } = await buildTree();
    const currentNodes = walkTasks(tree, (meta) => meta.is_current === true);
    const currentPaths = currentNodes.map((n) => n.path);

    // ── Clear focus ─────────────────────────────────────────────────────
    if (clear === true || !targetPath) {
      let previous = null;

      if (targetPath) {
        if (!currentPaths.includes(targetPath)) {
          const currents = await listCurrents(tree);
          return res.json({ previous: null, ...currentsResponse(currents) });
        }
        previous = targetPath;
      } else if (currentPaths.length === 0) {
        return res.json({ previous: null, ...currentsResponse([]) });
      } else if (currentPaths.length > 1) {
        return res.status(400).json({
          error: 'path required',
          message: 'چند تسک در تمرکز هستند؛ مسیر تسکی که باید پایان یابد را مشخص کنید.',
          currents: currentPaths,
        });
      } else {
        previous = currentPaths[0];
      }

      try {
        const result = await clearOneFocus(previous, { stop_note, work, status, skip_log });
        const { tree: t2 } = await buildTree();
        const currents = await listCurrents(t2);
        return res.json({ previous, ...result, ...currentsResponse(currents) });
      } catch (err) {
        if (err.code === 'E_STOP_NOTE') {
          return res.status(400).json({
            error: 'stop_note required',
            message: err.message,
            previous: err.previous,
          });
        }
        throw err;
      }
    }

    // ── Add focus to targetPath (additive; does not stop others) ─────────
    const targetAbs = resolveDataPath(targetPath);
    if (!existsSync(targetAbs)) {
      return res.status(404).json({ error: 'Not found', path: targetPath });
    }

    if (currentPaths.includes(targetPath)) {
      const currents = await listCurrents(tree);
      return res.json({ previous: null, ...currentsResponse(currents) });
    }

    if (currentPaths.length >= MAX_CURRENT_FOCUS) {
      return res.status(400).json({
        error: 'focus_limit',
        message: FOCUS_LIMIT_MESSAGE_FA,
        max: MAX_CURRENT_FOCUS,
        currents: currentPaths,
      });
    }

    await patchFrontmatter(targetPath, { is_current: true });
    await appendToLog(targetPath, [focusStartLine()]);

    autoCommit(`focus + ${toRelPath(targetAbs)}`);
    const { tree: t2 } = await buildTree();
    const currents = await listCurrents(t2);
    res.json({ previous: null, ...currentsResponse(currents) });
  } catch (err) {
    if (err.code === 'E_ESCAPE') return res.status(400).json({ error: err.message });
    console.error('[current:put]', err);
    res.status(500).json({ error: 'Failed to set current', message: err.message });
  }
});
