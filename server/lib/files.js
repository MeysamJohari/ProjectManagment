import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import matter from 'gray-matter';
import path from 'node:path';
import { resolveDataPath, toRelPath, ensureDirAsync } from './paths.js';

const NOW = () => new Date().toISOString();

/** Extract the `## Log` section from a body string (append-only server section). */
function extractLogSection(body) {
  if (!body) return '';
  const m = body.match(/^##\s+Log\b[\s\S]*/m);
  return m ? m[0].trimEnd() : '';
}

/** Merge edited body with the preserved Log section from the existing file. */
function mergeBodyPreservingLog(newBody, existingBody) {
  if (/^##\s+Log\b/m.test(newBody ?? '')) {
    return (newBody ?? '').trimEnd();
  }
  const logSection = extractLogSection(existingBody);
  const trimmed = (newBody ?? '').trimEnd();
  if (!logSection) return trimmed;
  if (!trimmed) return logSection;
  return `${trimmed}\n\n${logSection}`;
}

/** Append raw log lines to a body string (creates ## Log if absent). */
function appendLinesToContent(content, lineArr) {
  const stamp = NOW();
  const newLines = lineArr.map((l) => `- ${stamp} | ${l}`).join('\n');
  let result = content || '';

  if (/^##\s+Log\b/m.test(result)) {
    result = result.replace(/(^##\s+Log\b[^\n]*\n)/m, `$1${newLines}\n`);
  } else {
    const sep = result.trimEnd().length ? '\n\n' : '';
    result = `${result.trimEnd()}${sep}## Log\n${newLines}\n`;
  }
  return result;
}

/** Read & parse a Markdown file. Returns { path, frontmatter, body } or null if missing. */
export async function readItem(relPath) {
  const abs = resolveDataPath(relPath);
  if (!existsSync(abs)) return null;

  const raw = await fs.readFile(abs, 'utf8');
  const parsed = matter(raw);
  return {
    path: toRelPath(abs),
    frontmatter: parsed.data || {},
    body: parsed.content || '',
  };
}

async function readExisting(abs) {
  if (!existsSync(abs)) {
    return { data: {}, content: '' };
  }
  const parsed = matter(await fs.readFile(abs, 'utf8'));
  return { data: parsed.data || {}, content: parsed.content || '' };
}

function buildMergedFrontmatter(existingData, frontmatter) {
  const merged = {
    ...existingData,
    ...frontmatter,
    updated_at: NOW(),
  };
  if (!existingData.created_at && !merged.created_at) {
    merged.created_at = NOW();
  }
  return merged;
}

function toItem(abs, merged, body) {
  return { path: toRelPath(abs), frontmatter: merged, body: body || '' };
}

/**
 * Write (create or update) a Markdown file.
 * - Merges given frontmatter over the existing one (shallow).
 * - Replaces body wholesale.
 * - Touches updated_at.
 */
export async function writeItem(relPath, frontmatter = {}, body = undefined) {
  const abs = resolveDataPath(relPath);
  await ensureDirAsync(path.dirname(abs));

  const { data: existingData, content: existingBody } = await readExisting(abs);
  const merged = buildMergedFrontmatter(existingData, frontmatter);
  const finalBody =
    body !== undefined ? mergeBodyPreservingLog(body, existingBody) : existingBody;

  await fs.writeFile(abs, matter.stringify(finalBody || '', merged), 'utf8');
  return toItem(abs, merged, finalBody);
}

/**
 * Write item and optionally append log lines in a single read/write cycle.
 * Used by POST /api/item when status changes.
 */
export async function writeItemWithLog(relPath, frontmatter = {}, body = undefined, logLines = []) {
  const abs = resolveDataPath(relPath);
  await ensureDirAsync(path.dirname(abs));

  const { data: existingData, content: existingBody } = await readExisting(abs);
  const merged = buildMergedFrontmatter(existingData, frontmatter);
  let finalBody =
    body !== undefined ? mergeBodyPreservingLog(body, existingBody) : existingBody;

  if (logLines.length > 0) {
    finalBody = appendLinesToContent(finalBody, logLines);
  }

  await fs.writeFile(abs, matter.stringify(finalBody || '', merged), 'utf8');
  return toItem(abs, merged, finalBody);
}

/** Update ONLY the frontmatter, leaving body untouched. Returns the new item. */
export async function patchFrontmatter(relPath, patch) {
  const abs = resolveDataPath(relPath);
  if (!existsSync(abs)) return null;

  const parsed = matter(await fs.readFile(abs, 'utf8'));
  const merged = {
    ...parsed.data,
    ...patch,
    updated_at: NOW(),
  };
  await fs.writeFile(abs, matter.stringify(parsed.content || '', merged), 'utf8');
  return toItem(abs, merged, parsed.content || '');
}

/**
 * Append raw lines to the body's `## Log` section, creating it if absent.
 * Returns the full item, or null if the file is missing.
 */
export async function appendToLog(relPath, lines) {
  if (!lines || (Array.isArray(lines) ? lines.length : 1) === 0) return null;
  const lineArr = Array.isArray(lines) ? lines : [lines];

  const abs = resolveDataPath(relPath);
  if (!existsSync(abs)) return null;

  const parsed = matter(await fs.readFile(abs, 'utf8'));
  const content = appendLinesToContent(parsed.content || '', lineArr);

  await fs.writeFile(abs, matter.stringify(content, parsed.data), 'utf8');
  return toItem(abs, parsed.data || {}, content);
}

/**
 * Append a log line and optionally replace the non-log body (notes).
 * Single read/write for POST /api/item/log.
 */
export async function appendLogWithNotes(relPath, lines, notesBody) {
  if (!lines || (Array.isArray(lines) ? lines.length : 1) === 0) return null;
  const lineArr = Array.isArray(lines) ? lines : [lines];

  const abs = resolveDataPath(relPath);
  if (!existsSync(abs)) return null;

  const parsed = matter(await fs.readFile(abs, 'utf8'));
  const existingLog = extractLogSection(parsed.content || '');
  const notes =
    notesBody !== undefined
      ? String(notesBody).trimEnd()
      : stripLogFromContent(parsed.content || '');

  let content;
  if (existingLog) {
    const base = notes ? `${notes}\n\n${existingLog}` : existingLog;
    content = appendLinesToContent(base, lineArr);
  } else {
    content = appendLinesToContent(notes, lineArr);
  }

  await fs.writeFile(abs, matter.stringify(content, parsed.data), 'utf8');
  return toItem(abs, parsed.data || {}, content);
}

function stripLogFromContent(body) {
  if (!body) return '';
  const m = body.match(/^##\s+Log\b/m);
  if (!m) return body.trimEnd();
  return body.slice(0, m.index).trimEnd();
}
