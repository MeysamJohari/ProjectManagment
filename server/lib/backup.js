import simpleGit from 'simple-git';
import { getDataDir, ensureDir } from './paths.js';
import { invalidateTreeCache } from './tree.js';
import { existsSync } from 'node:fs';
import path from 'node:path';

let git = null;
let ready = false;

/** On startup: ensure DATA_DIR is a git repo (local-only, no remote). */
export async function ensureRepo() {
  const dataDir = getDataDir();
  ensureDir(dataDir);
  const gitDir = path.join(dataDir, '.git');
  if (!existsSync(gitDir)) {
    const g = simpleGit(dataDir);
    try {
      await g.init();
      try {
        await g.addConfig('user.email', 'personal-pm@local', false, 'local');
        await g.addConfig('user.name', 'Personal PM (auto)', false, 'local');
      } catch {
        /* ignore */
      }
      console.log('[backup] git repo initialized in', dataDir);
    } catch (err) {
      console.warn('[backup] git init failed — backup disabled:', err.message);
      return false;
    }
  }
  git = simpleGit(dataDir);
  ready = true;
  return true;
}

/**
 * Fire-and-forget auto-commit after a mutation.
 * Invalidates the in-memory tree cache immediately.
 * @param {string} message
 * @param {string|string[]} [paths]  relative paths under DATA_DIR; omit for `git add -A`
 */
export function autoCommit(message, paths) {
  invalidateTreeCache();
  if (!ready || !git) return;
  (async () => {
    try {
      const list = Array.isArray(paths) ? paths : paths ? [paths] : null;
      if (list?.length) {
        const normalized = list.map((p) => String(p).replace(/\\/g, '/'));
        await git.add(normalized);
      } else {
        await git.add('-A');
      }
      const status = await git.status();
      if (status.isClean()) return;
      await git.commit(`auto: ${message}`);
    } catch (err) {
      console.warn('[backup] git commit failed:', err.message);
    }
  })();
}
