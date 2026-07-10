// Time engine: turn parsed `## Log` focus events into measurable durations.
// Pure ESM. The single place that knows how a "focus session" is defined,
// used by the server stats endpoint and the client live timer.

import { parseLogFromBody } from './log.js';

/**
 * Build the list of focus sessions from parsed log events.
 * A session is a `focus: started` paired with the next `focus: stopped`.
 * - Events are sorted by timestamp ascending first (disk order may be newest-first
 *   when lines were prepended under `## Log`).
 * - A trailing `started` with no `stopped` is an OPEN session (end = now) when
 *   `countOpen` is true; otherwise the orphan start is ignored (abandoned focus).
 * - A stray `started` while one is already open closes the previous defensively.
 *
 * @param {Array} events   parsed log events (any order)
 * @param {number} now     epoch ms used to close an open session
 * @param {{ countOpen?: boolean }} [opts]
 * @returns {Array<{start:number,end:number,ms:number,open:boolean,note?:string}>}
 */
export function computeSessions(events, now = Date.now(), { countOpen = true } = {}) {
  const sessions = [];
  let openStart = null;

  const focusEvents = (events || [])
    .filter((ev) => ev && ev.kind === 'focus')
    .map((ev) => ({ ev, t: Date.parse(ev.timestamp) }))
    .filter(({ t }) => !Number.isNaN(t))
    .sort((a, b) => a.t - b.t || 0);

  for (const { ev, t } of focusEvents) {
    if (ev.action === 'started') {
      if (openStart !== null) {
        sessions.push({ start: openStart, end: t, ms: Math.max(0, t - openStart), open: false });
      }
      openStart = t;
    } else if (ev.action === 'stopped') {
      if (openStart !== null) {
        sessions.push({
          start: openStart,
          end: t,
          ms: Math.max(0, t - openStart),
          open: false,
          note: ev.note,
        });
        openStart = null;
      }
    }
  }

  if (openStart !== null && countOpen) {
    sessions.push({ start: openStart, end: now, ms: Math.max(0, now - openStart), open: true });
  }
  return sessions;
}

/** Convenience: sessions straight from a markdown body. */
export function sessionsFromBody(body, now = Date.now()) {
  return computeSessions(parseLogFromBody(body), now);
}

/** Total focused milliseconds across all sessions. */
export function totalFocusMs(events, now = Date.now()) {
  return computeSessions(events, now).reduce((sum, s) => sum + s.ms, 0);
}

/** Total focused milliseconds straight from a markdown body. */
export function totalFocusMsFromBody(body, now = Date.now()) {
  return sessionsFromBody(body, now).reduce((sum, s) => sum + s.ms, 0);
}

/** ISO start time of the currently-open focus session in a body, or null. */
export function openSessionSince(body, now = Date.now()) {
  const open = sessionsFromBody(body, now).find((s) => s.open);
  return open ? new Date(open.start).toISOString() : null;
}

/** Local `YYYY-MM-DD` key for an epoch-ms timestamp. */
export function dayKey(ts) {
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Split a session's milliseconds across the local calendar days it spans.
 * A session crossing midnight is attributed proportionally to each day.
 * @returns {Object<string, number>} map of dayKey → ms
 */
export function attributeMsByDay(session) {
  const out = {};
  let cursor = session.start;
  while (cursor < session.end) {
    const key = dayKey(cursor);
    const nextMidnight = new Date(cursor);
    nextMidnight.setHours(24, 0, 0, 0);
    const segEnd = Math.min(session.end, nextMidnight.getTime());
    out[key] = (out[key] || 0) + (segEnd - cursor);
    cursor = segEnd;
  }
  return out;
}

/** Format milliseconds as a compact Persian-agnostic `Hh Mm` / `Mm` / `<1m`. */
export function formatDurationMs(ms) {
  if (!ms || ms < 0) return '0m';
  const totalMin = Math.floor(ms / 60000);
  if (totalMin < 1) return '<1m';
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** Format milliseconds as a live `H:MM:SS` clock (for the running timer). */
export function formatClock(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
