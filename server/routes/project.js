import { Router } from 'express';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { resolveDataPath, toRelPath, normalizeRelPath, ensureDirAsync } from '../lib/paths.js';
import { autoCommit } from '../lib/backup.js';
import { invalidateTreeCache } from '../lib/tree.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const projectRouter = Router();

function slugifyFolderName(text) {
  const slug = String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[\u0600-\u06FF\s]+/g, '-')
    .replace(/[^\w-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || `project-${Date.now()}`;
}

projectRouter.post(
  '/project',
  asyncHandler(async (req, res) => {
    const { title, parentPath = '' } = req.body || {};
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Missing "title" in body' });
    }

    const cleanTitle = String(title).trim();
    const parent = normalizeRelPath(parentPath);

    if (parent === '_inbox' || parent.startsWith('_inbox/')) {
      return res.status(400).json({
        error: 'Cannot create a project inside _inbox',
        message: 'پروژه‌ها باید در ریشه یا داخل پروژهٔ دیگر ساخته شوند.',
      });
    }

    const baseName = slugifyFolderName(cleanTitle);
    let folderRel = parent ? `${parent}/${baseName}` : baseName;
    let folderAbs = resolveDataPath(folderRel);

    if (existsSync(folderAbs)) {
      folderRel = parent ? `${parent}/${baseName}-${Date.now()}` : `${baseName}-${Date.now()}`;
      folderAbs = resolveDataPath(folderRel);
    }

    await ensureDirAsync(folderAbs);

    const now = new Date().toISOString();
    const projectFile = path.join(folderAbs, '_project.md');
    const content = matter.stringify('', {
      title: cleanTitle,
      type: 'project',
      created_at: now,
      updated_at: now,
    });
    await fs.writeFile(projectFile, content, 'utf8');

    invalidateTreeCache();
    autoCommit(`${toRelPath(projectFile)} created`, [folderAbs, projectFile]);
    res.status(201).json({
      path: toRelPath(folderAbs),
      title: cleanTitle,
    });
  })
);

projectRouter.delete(
  '/project',
  asyncHandler(async (req, res) => {
    const { path: relPath } = req.query;
    if (!relPath) return res.status(400).json({ error: 'Missing "path" query param' });

    const cleaned = normalizeRelPath(relPath);
    if (!cleaned || cleaned === '_inbox' || cleaned.startsWith('_inbox/')) {
      return res.status(400).json({
        error: 'Cannot delete inbox',
        message: 'صندوق ورودی قابل حذف نیست.',
      });
    }

    const abs = resolveDataPath(cleaned);
    if (!existsSync(abs)) return res.status(404).json({ error: 'Not found', path: relPath });

    const stat = await fs.stat(abs);
    if (!stat.isDirectory()) {
      return res.status(400).json({ error: 'Path is not a project folder' });
    }

    await fs.rm(abs, { recursive: true, force: true });

    invalidateTreeCache();
    autoCommit(`${cleaned} deleted`, abs);
    res.json({ ok: true });
  })
);
