import { Router } from 'express';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { readItem, writeItem, writeItemWithLog, appendLogWithNotes } from '../lib/files.js';
import { resolveDataPath, toRelPath, normalizeRelPath, ensureDirAsync } from '../lib/paths.js';
import { statusChangeLine, noteLine } from '../lib/log.js';
import { autoCommit } from '../lib/backup.js';
import { setFolderOrder } from '../lib/treeOrder.js';
import { invalidateTreeCache } from '../lib/tree.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const itemRouter = Router();

itemRouter.get(
  '/item',
  asyncHandler(async (req, res) => {
    const { path: relPath } = req.query;
    if (!relPath) return res.status(400).json({ error: 'Missing "path" query param' });

    const item = await readItem(relPath);
    if (!item) return res.status(404).json({ error: 'Not found', path: relPath });
    res.json(item);
  })
);

itemRouter.post(
  '/item/log',
  asyncHandler(async (req, res) => {
    const { path: relPath, text, notes } = req.body || {};
    if (!relPath) return res.status(400).json({ error: 'Missing "path" in body' });
    const trimmed = String(text ?? '').trim();
    if (trimmed.length < 3) {
      return res.status(400).json({ error: 'Note text is too short (min 3 characters)' });
    }

    if (!existsSync(resolveDataPath(relPath))) {
      return res.status(404).json({ error: 'Not found', path: relPath });
    }

    const item =
      notes !== undefined
        ? await appendLogWithNotes(relPath, [noteLine(trimmed)], notes)
        : await appendLogWithNotes(relPath, [noteLine(trimmed)]);

    invalidateTreeCache();
    autoCommit(`${relPath} work logged`, relPath);
    res.json(item);
  })
);

itemRouter.post(
  '/item',
  asyncHandler(async (req, res) => {
    const { path: relPath, frontmatter = {}, body } = req.body || {};
    if (!relPath) return res.status(400).json({ error: 'Missing "path" in body' });

    if (Object.prototype.hasOwnProperty.call(frontmatter, 'is_current')) {
      return res.status(400).json({
        error: 'is_current cannot be set via /api/item',
        message: 'Use PUT /api/current to change the current focus.',
      });
    }

    const abs = resolveDataPath(relPath);
    let oldStatus;

    if (existsSync(abs)) {
      const existing = await readItem(relPath);
      oldStatus = existing?.frontmatter?.status;
    } else {
      frontmatter.created_at = frontmatter.created_at || new Date().toISOString();
      if (!('type' in frontmatter)) frontmatter.type = 'task';
      if (!('status' in frontmatter)) frontmatter.status = 'backlog';
    }

    const newStatus = frontmatter.status;
    const statusChanged =
      newStatus !== undefined && oldStatus !== undefined && newStatus !== oldStatus;

    let item;
    if (statusChanged) {
      item = await writeItemWithLog(
        relPath,
        frontmatter,
        body,
        [statusChangeLine(oldStatus, newStatus)]
      );
    } else {
      item = await writeItem(relPath, frontmatter, body);
    }

    invalidateTreeCache();
    autoCommit(`${toRelPath(abs)} updated`, abs);
    res.json(item);
  })
);

itemRouter.delete(
  '/item',
  asyncHandler(async (req, res) => {
    const { path: relPath } = req.query;
    if (!relPath) return res.status(400).json({ error: 'Missing "path" query param' });

    const abs = resolveDataPath(relPath);
    if (!existsSync(abs)) return res.status(404).json({ error: 'Not found', path: relPath });

    await fs.unlink(abs);

    invalidateTreeCache();
    autoCommit(`${relPath} deleted`, abs);
    res.json({ ok: true });
  })
);

itemRouter.post(
  '/move',
  asyncHandler(async (req, res) => {
    const { from, to } = req.body || {};
    if (!from || !to) return res.status(400).json({ error: 'Missing "from" or "to" in body' });

    const srcAbs = resolveDataPath(from);
    const destDirAbs = resolveDataPath(to);

    if (!existsSync(srcAbs)) return res.status(404).json({ error: 'Source not found', path: from });

    const srcName = path.basename(srcAbs);
    if (srcName.startsWith('.') || srcName === '_project.md') {
      return res.status(400).json({ error: 'Cannot move this file' });
    }

    await ensureDirAsync(destDirAbs);

    let destAbs = path.join(destDirAbs, srcName);
    if (existsSync(destAbs) && srcAbs !== destAbs) {
      const ext = path.extname(srcName);
      const base = path.basename(srcName, ext);
      destAbs = path.join(destDirAbs, `${base}-${Date.now()}${ext}`);
    }

    await fs.rename(srcAbs, destAbs);

    invalidateTreeCache();
    autoCommit(`moved ${from} → ${toRelPath(destAbs)}`, [srcAbs, destAbs]);
    res.json({ ok: true, newPath: toRelPath(destAbs) });
  })
);

itemRouter.post(
  '/reorder',
  asyncHandler(async (req, res) => {
    const { parentPath = '', orderedPaths } = req.body || {};
    if (!Array.isArray(orderedPaths) || orderedPaths.length === 0) {
      return res.status(400).json({ error: 'Missing "orderedPaths" array in body' });
    }

    const parent = normalizeRelPath(parentPath);
    if (parent === '_inbox' || parent.startsWith('_inbox/')) {
      return res.status(400).json({ error: 'Cannot reorder inside _inbox' });
    }

    for (const p of orderedPaths) {
      const cleaned = normalizeRelPath(p);
      if (cleaned === '_inbox' || cleaned.startsWith('_inbox/')) {
        return res.status(400).json({ error: 'Cannot reorder _inbox' });
      }
      const abs = resolveDataPath(cleaned);
      if (!existsSync(abs)) {
        return res.status(404).json({ error: 'Folder not found', path: cleaned });
      }
      const stat = await fs.stat(abs);
      if (!stat.isDirectory()) {
        return res.status(400).json({ error: 'Path is not a folder', path: cleaned });
      }
    }

    const saved = await setFolderOrder(parent, orderedPaths);
    invalidateTreeCache();
    autoCommit(`reordered folders under ${parent || 'root'}`);
    res.json({ ok: true, order: saved });
  })
);
