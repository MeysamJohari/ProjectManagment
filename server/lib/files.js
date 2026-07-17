import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import matter from 'gray-matter';
import path from 'node:path';
import { resolveDataPath, toRelPath, ensureDir } from './paths.js';
import { clearLogSectionContent, findLogSectionRange } from './log.js';

const NOW = () => new Date().toISOString();

/** Extract the `## Log` section from a body string (append-only server section). */
function extractLogSection(body) {
  const range = findLogSectionRange(body);
  if (!range) return '';
  return body.slice(range.start, range.end).trimEnd();
}

/** Merge edited body with the preserved Log section from the existing file. */
export function mergeBodyPreservingLog(newBody, existingBody) {
  // Client sent an explicit Log section — use as-is (user may have edited/deleted lines).
  if (/^##\s+Log\b/m.test(newBody ?? '')) {
    return (newBody ?? '').trimEnd();
  }
  const logSection = extractLogSection(existingBody);
  const trimmed = (newBody ?? '').trimEnd();
  if (!logSection) return trimmed;
  if (!trimmed) return logSection;
  return `${trimmed}\n\n${logSection}`;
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

/**
 * Write (create or update) a Markdown file.
 * - Merges given frontmatter over the existing one (shallow).
 * - Replaces body wholesale.
 * - Touches updated_at.
 * NOTE: callers must enforce the `is_current` rule and Log appends themselves;
 * this function is a low-level writer.
 */
export async function writeItem(relPath, frontmatter = {}, body = undefined) {
  const abs = resolveDataPath(relPath);
  ensureDir(path.dirname(abs));

  let existingData = {};
  let existingBody = '';
  if (existsSync(abs)) {
    const parsed = matter(await fs.readFile(abs, 'utf8'));
    existingData = parsed.data || {};
    existingBody = parsed.content || '';
  }

  const merged = {
    ...existingData,
    ...frontmatter,
    updated_at: NOW(),
  };
  // created_at is immutable once set — never clobber from a partial patch / Date round-trip.
  if (existingData.created_at) {
    merged.created_at =
      existingData.created_at instanceof Date
        ? existingData.created_at.toISOString()
        : existingData.created_at;
  } else if (!merged.created_at) {
    merged.created_at = NOW();
  } else if (merged.created_at instanceof Date) {
    merged.created_at = merged.created_at.toISOString();
  }

  const finalBody =
    body !== undefined ? mergeBodyPreservingLog(body, existingBody) : existingBody;
  const fileString = matter.stringify(finalBody || '', merged);
  await fs.writeFile(abs, fileString, 'utf8');
  return { path: toRelPath(abs), frontmatter: merged, body: finalBody || '' };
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
  return { path: toRelPath(abs), frontmatter: merged, body: parsed.content || '' };
}

/** Append raw lines to the body's `## Log` section, creating it if absent. */
export async function appendToLog(relPath, lines) {
  if (!lines || (Array.isArray(lines) ? lines.length : 1) === 0) return;
  const lineArr = Array.isArray(lines) ? lines : [lines];

  const abs = resolveDataPath(relPath);
  if (!existsSync(abs)) return null;

  const parsed = matter(await fs.readFile(abs, 'utf8'));
  let content = parsed.content || '';

  const stamp = NOW();
  const newLines = lineArr.map((l) => `- ${stamp} | ${l}`).join('\n');

  const range = findLogSectionRange(content);
  if (range) {
    // Append at end of ## Log (oldest→newest). Prepending broke session pairing
    // and disagreed with LogTimeline's "file is chronological" contract.
    const before = content.slice(0, range.end);
    const after = content.slice(range.end);
    const sep = before.endsWith('\n') ? '' : '\n';
    content = `${before}${sep}${newLines}\n${after}`;
  } else {
    // No Log section yet — create one at the end (separated from body).
    const sep = content.trimEnd().length ? '\n\n' : '';
    content = `${content.trimEnd()}${sep}## Log\n${newLines}\n`;
  }

  await fs.writeFile(abs, matter.stringify(content, parsed.data), 'utf8');
  return toRelPath(abs);
}

/**
 * Clear the `## Log` section body (keep heading). Returns path or null.
 * If no Log section exists, returns null without writing.
 */
export async function clearItemLog(relPath) {
  const abs = resolveDataPath(relPath);
  if (!existsSync(abs)) return null;

  const parsed = matter(await fs.readFile(abs, 'utf8'));
  const content = parsed.content || '';
  if (!findLogSectionRange(content)) return null;

  const next = clearLogSectionContent(content);
  await fs.writeFile(abs, matter.stringify(next, parsed.data), 'utf8');
  return toRelPath(abs);
}
