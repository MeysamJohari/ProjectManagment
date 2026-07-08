// Parse/build `## Checklist` sections in task bodies (markdown `- [ ]` / `- [x]`).

import { stripLogFromBody } from './format.js';

const HEADING_RE = /^##\s+Checklist\b[^\n]*$/m;

function findChecklistSectionRange(body) {
  if (!body) return null;
  const match = HEADING_RE.exec(body);
  if (!match) return null;

  const start = match.index;
  let contentStart = start + match[0].length;
  if (body[contentStart] === '\n') contentStart += 1;

  const rest = body.slice(contentStart);
  const nextHeading = rest.search(/^##\s+/m);
  const end = nextHeading === -1 ? body.length : contentStart + nextHeading;
  return { start, contentStart, end };
}

/** Parse checklist items from body. */
export function parseChecklistFromBody(body) {
  const range = findChecklistSectionRange(body);
  if (!range) return [];
  const raw = body.slice(range.contentStart, range.end);
  const items = [];
  for (const line of raw.split('\n')) {
    const m = line.match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/);
    if (m) items.push({ text: m[2].trim(), checked: m[1].toLowerCase() === 'x' });
  }
  return items;
}

export function extractChecklistRawText(body) {
  const range = findChecklistSectionRange(body);
  if (!range) return '';
  return body.slice(range.contentStart, range.end).replace(/\s+$/, '');
}

/** Remove checklist section from body (keeps Log and other sections). */
export function stripChecklistFromBody(body) {
  const range = findChecklistSectionRange(body);
  if (!range) return (body ?? '').replace(/\n{3,}/g, '\n\n').trim();
  const stripped = body.slice(0, range.start) + body.slice(range.end);
  return stripped.replace(/\n{3,}/g, '\n\n').trim();
}

/** Serialize items to markdown lines (without heading). */
export function serializeChecklistLines(items) {
  return (items || [])
    .filter((it) => String(it.text || '').trim())
    .map((it) => `- [${it.checked ? 'x' : ' '}] ${String(it.text).trim()}`)
    .join('\n');
}

/** Build checklist block with heading. */
export function buildChecklistBlock(items) {
  const lines = serializeChecklistLines(items);
  if (!lines) return '';
  return `## Checklist\n${lines}`;
}

/**
 * Combine optional pre-content, checklist items, and log raw text into full body.
 * Preserves section order: pre → Checklist → Log.
 */
export function buildBodySections({ preContent = '', checklistItems = null, logRawText = '' }) {
  const parts = [];
  const pre = (preContent ?? '').trim();
  if (pre) parts.push(pre);

  if (checklistItems && checklistItems.length > 0) {
    const block = buildChecklistBlock(checklistItems);
    if (block) parts.push(block);
  }

  const trimmedLog = (logRawText ?? '').trim();
  if (trimmedLog) {
    const logBlock = trimmedLog.startsWith('## Log') ? trimmedLog : `## Log\n${trimmedLog}`;
    parts.push(logBlock);
  }

  return parts.join('\n\n');
}

/** Progress stats for a checklist. */
export function checklistProgress(items) {
  const list = items || [];
  const total = list.length;
  const done = list.filter((i) => i.checked).length;
  return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

/** Strip both Checklist and Log — free-form notes only. */
export function stripStructuredSections(body) {
  return stripChecklistFromBody(stripLogFromBody(body));
}
