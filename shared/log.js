// Single source of truth for the `## Log` format: line builders + parser.
// Imported by BOTH the server (server/lib/log.js) and the client
// (client/src/lib/format.js) so the two sides can never drift apart.
//
// Pure ESM, no Node or browser APIs — safe to import anywhere.

// ── Line builders ─────────────────────────────────────────────────────────

/** Collapse newlines/whitespace and neutralize `"` so one log entry stays one physical line. */
function sanitizeLogField(value) {
  return String(value ?? '')
    .replace(/"/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function statusChangeLine(from, to) {
  return `status: ${from} → ${to}`;
}

export function focusStartLine() {
  return `focus: started`;
}

export function focusStopLine(note) {
  // Wrap the note in quotes so the timeline parser can split on the leading quote.
  return `focus: stopped | "${sanitizeLogField(note)}"`;
}

export function noteLine(text) {
  return `note: "${sanitizeLogField(text)}"`;
}

/** Structured manual work entry: title + description + optional link. */
export function workEntryLine({ title, description = '', link }) {
  let line = `work: "${sanitizeLogField(title)}" | "${sanitizeLogField(description)}"`;
  if (link) line += ` | link:"${sanitizeLogField(link)}"`;
  return line;
}

function parseWorkExtras(rest) {
  const linkMatch = rest.match(/\|\s*link:"(.*)"/);
  return linkMatch ? { link: linkMatch[1] } : {};
}

/**
 * True when a physical line starts a new log entry (`- ISO | ...`).
 * Continuation fragments (e.g. after a newline inside a quoted field) return false.
 */
export function isLogEntryStart(line) {
  const t = String(line ?? '').replace(/^[-•]\s*/, '').trim();
  return /^\d{4}-\d{2}-\d{2}T/.test(t);
}

/**
 * Split log section text into logical entries.
 * Rejoins wrapped lines so a multiline `work:` / `note:` still parses as one event.
 */
export function splitLogLines(raw) {
  const logical = [];
  for (const line of String(raw ?? '').split('\n')) {
    if (!line.trim()) continue;
    if (logical.length > 0 && !isLogEntryStart(line)) {
      logical[logical.length - 1] += ` ${line.trim()}`;
      continue;
    }
    logical.push(line);
  }
  return logical;
}

// ── Parser ─────────────────────────────────────────────────────────────────

/**
 * Parse a single Log line into a structured event.
 * Examples it handles:
 *   - 2026-06-20T14:30:00Z | status: active → paused
 *   - 2026-06-21T09:00:00Z | focus: started
 *   - 2026-06-21T12:15:00Z | focus: stopped | "until here..."
 *   - 2026-06-21T12:15:00Z | note: "quick note"
 *   - 2026-06-21T12:15:00Z | work: "title" | "desc" | link:"http..."
 * Returns null for empty lines; { kind: 'unknown' } for unrecognised ones.
 */
export function parseLogLine(rawLine) {
  const line = String(rawLine).replace(/^[-•]\s*/, '').trim();
  if (!line) return null;

  // Split timestamp | rest
  const pipeIdx = line.indexOf('|');
  if (pipeIdx === -1) return null;

  const timestamp = line.slice(0, pipeIdx).trim();
  const rest = line.slice(pipeIdx + 1).trim();

  let m;
  if ((m = rest.match(/^status:\s*(\w+)\s*→\s*(\w+)$/))) {
    return { timestamp, kind: 'status', from: m[1], to: m[2] };
  }
  if ((m = rest.match(/^focus:\s*started$/))) {
    return { timestamp, kind: 'focus', action: 'started' };
  }
  if ((m = rest.match(/^focus:\s*stopped\s*\|\s*"(.*)"$/))) {
    return { timestamp, kind: 'focus', action: 'stopped', note: m[1] };
  }
  if ((m = rest.match(/^note:\s*"(.*)"$/))) {
    return { timestamp, kind: 'note', text: m[1] };
  }
  // Title must be non-greedy — a greedy `(.*)` steals `" | "desc` when a link is present.
  if ((m = rest.match(/^work:\s*"(.*?)"\s*\|\s*"(.*?)"(.*)$/))) {
    return {
      timestamp,
      kind: 'work',
      title: m[1],
      description: m[2],
      ...parseWorkExtras(m[3] || ''),
    };
  }
  // Recover truncated / unclosed description (newline split before the closing quote).
  if ((m = rest.match(/^work:\s*"(.*?)"\s*\|\s*"(.*)$/))) {
    let description = m[2];
    let extras = '';
    const linkAt = description.search(/\|\s*link:"/);
    if (linkAt !== -1) {
      extras = description.slice(linkAt);
      description = description.slice(0, linkAt).replace(/"\s*$/, '').trimEnd();
    } else {
      description = description.replace(/"\s*$/, '');
    }
    return {
      timestamp,
      kind: 'work',
      title: m[1],
      description,
      ...parseWorkExtras(extras),
    };
  }
  // Fallback: keep the raw text so nothing is lost.
  return { timestamp, kind: 'unknown', text: rest };
}

/**
 * Locate the `## Log` section in a body string.
 * Avoids `$` with the `m` flag (which matches end-of-line, not end-of-string —
 * see KNOWN_ISSUES rule J).
 */
export function findLogSectionRange(body) {
  if (!body) return null;
  const headingRe = /^##\s+Log\b[^\n]*$/m;
  const match = headingRe.exec(body);
  if (!match) return null;

  const start = match.index;
  let contentStart = start + match[0].length;
  if (body[contentStart] === '\n') contentStart += 1;

  const rest = body.slice(contentStart);
  const nextHeading = rest.search(/^##\s+/m);
  const end = nextHeading === -1 ? body.length : contentStart + nextHeading;
  return { start, contentStart, end };
}

/** Extract the `## Log` block from a body string and return parsed events. */
export function parseLogFromBody(body) {
  if (!body) return [];
  const range = findLogSectionRange(body);
  if (!range) return [];
  const raw = body.slice(range.contentStart, range.end);
  return splitLogLines(raw).map(parseLogLine).filter(Boolean);
}

/**
 * Replace the content payload of a single raw log line, keeping its timestamp.
 * `rawLine` looks like `- ISO | rest` or `ISO | rest`.
 * Returns the rebuilt raw line (same bullet style as input).
 */
export function rebuildLogRawLine(rawLine, payloadRest) {
  const line = String(rawLine ?? '');
  const bullet = line.match(/^([-•]\s*)/)?.[1] ?? '- ';
  const trimmed = line.replace(/^[-•]\s*/, '').trim();
  const pipeIdx = trimmed.indexOf('|');
  if (pipeIdx === -1) return `${bullet}${payloadRest}`;
  const timestamp = trimmed.slice(0, pipeIdx).trim();
  return `${bullet}${timestamp} | ${payloadRest}`;
}

/**
 * Replace line at `index` among logical log lines in `logRawText`.
 * `payloadRest` is the part after `timestamp | ` (e.g. from workEntryLine()).
 * Uses `splitLogLines` so wrapped/continued entries share one index with the parser.
 */
export function replaceLogLineAt(logRawText, index, payloadRest) {
  const lines = splitLogLines(logRawText);
  if (index < 0 || index >= lines.length) return logRawText;
  lines[index] = rebuildLogRawLine(lines[index], payloadRest);
  return lines.join('\n');
}

/** Clear Log section content but keep the `## Log` heading (and surrounding body). */
export function clearLogSectionContent(body) {
  if (!body) return body;
  const range = findLogSectionRange(body);
  if (!range) return body;
  const before = body.slice(0, range.contentStart);
  const after = body.slice(range.end);
  return `${before}${after}`;
}
