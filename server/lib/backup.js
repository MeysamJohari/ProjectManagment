import simpleGit from 'simple-git';
import { getDataDir, ensureDir } from './paths.js';
import { existsSync } from 'node:fs';
import path from 'node:path';

let git = null;
let ready = false;
let pendingPaths = new Set();
let pendingMessage = 'update';
let commitTimer = null;

const DEBOUNCE_MS = 2000;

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
      } catch { /* ignore */ }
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

async function runCommit() {
  if (!ready || !git) return;
  const paths = [...pendingPaths];
  const message = pendingMessage;
  pendingPaths.clear();
  pendingMessage = 'update';
  commitTimer = null;

  try {
    const dataDir = getDataDir();
    if (paths.length > 0) {
      const relPaths = paths.map((p) => {
        const rel = path.relative(dataDir, p).replace(/\\/g, '/');
        return rel || '.';
      });
      await git.add(relPaths);
    } else {
      await git.add('-A');
    }
    const status = await git.status();
    if (status.isClean()) return;
    await git.commit(`auto: ${message}`);
  } catch (err) {
    console.warn('[backup] git commit failed:', err.message);
  }
}

/**
 * Fire-and-forget auto-commit after a mutation (debounced, scoped paths).
 * @param {string} message
 * @param {string|string[]} [changedPaths] absolute or relative paths under DATA_DIR
 */
export function autoCommit(message, changedPaths) {
  if (!ready || !git) return;
  pendingMessage = message;

  if (changedPaths) {
    const dataDir = getDataDir();
    const list = Array.isArray(changedPaths) ? changedPaths : [changedPaths];
    for (const p of list) {
      const abs = path.isAbsolute(p) ? p : path.join(dataDir, p.replace(/\\/g, '/'));
      pendingPaths.add(abs);
    }
  }

  if (commitTimer) clearTimeout(commitTimer);
  commitTimer = setTimeout(() => {
    runCommit().catch((err) => console.warn('[backup] commit error:', err.message));
  }, DEBOUNCE_MS);
  if (commitTimer.unref) commitTimer.unref();
}
