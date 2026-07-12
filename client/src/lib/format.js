// Persian-friendly formatting helpers (client-side).
// Log parsing/building comes from the shared module (single source of truth,
// mirrors the server — see AGENT.md §3.9 / KNOWN_ISSUES rule J).
import {
  parseLogLine,
  parseLogFromBody,
  findLogSectionRange,
  noteLine,
  workEntryLine,
  replaceLogLineAt,
  splitLogLines,
} from '@shared/log.js';

export { parseLogLine, parseLogFromBody, replaceLogLineAt, splitLogLines };

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** Convert a number/string to Persian digits. */
export function toFa(value) {
  return String(value ?? '').replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

// ── Jalali (Persian calendar) formatting via Intl ──────────────────────────
const jDate = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' });
const jDateTime = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' });
const jShort = new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric' });

/** Format an ISO timestamp as Jalali date + time: «۱ تیر ۱۴۰۴، ۱۴:۳۰». */
export function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return jDateTime.format(d);
}

/** Format an ISO/date string as a Jalali date only: «۱ تیر ۱۴۰۴». */
export function formatJalali(iso) {
  if (!iso) return '';
  const d = toDate(iso);
  if (!d) return iso;
  return jDate.format(d);
}

/** Short Jalali date «۱ تیر» for compact chips/axes. */
export function formatJalaliShort(iso) {
  if (!iso) return '';
  const d = toDate(iso);
  if (!d) return iso;
  return jShort.format(d);
}

// Latin-digit numeric parts in the Persian calendar (for math, not display).
const jNumParts = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function jalaliParts(date) {
  const out = {};
  for (const p of jNumParts.formatToParts(date)) {
    if (p.type === 'year' || p.type === 'month' || p.type === 'day') out[p.type] = Number(p.value);
  }
  return out;
}

function localDayKey(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Days of the current Jalali month, each mapped to its Gregorian local date key.
 * Lets calendar-aligned charts join against data stored with Gregorian dates.
 * @returns {Array<{ date: string, day: number, isToday: boolean, isFuture: boolean }>}
 *   `date` is Gregorian `YYYY-MM-DD`, `day` is the Jalali day of month (1-based).
 */
export function currentJalaliMonthDays(now = new Date()) {
  const today = startOfLocalDay(now);
  const { month, day } = jalaliParts(today);
  const start = new Date(today);
  start.setDate(start.getDate() - (day - 1));
  const days = [];
  for (let i = 0; i < 31; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    if (jalaliParts(d).month !== month) break;
    days.push({
      date: localDayKey(d),
      day: i + 1,
      isToday: d.getTime() === today.getTime(),
      isFuture: d.getTime() > today.getTime(),
    });
  }
  return days;
}

/** Parse an ISO datetime or a plain YYYY-MM-DD (as local date). */
function toDate(value) {
  if (!value) return null;
  const s = String(value);
  const dateOnly = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function startOfLocalDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Whole-day difference between a due date and today (negative = overdue). */
export function dueDaysDiff(dueDate, now = new Date()) {
  const d = toDate(dueDate);
  if (!d) return null;
  const a = startOfLocalDay(d).getTime();
  const b = startOfLocalDay(now).getTime();
  return Math.round((a - b) / 86400000);
}

/**
 * Human, RTL-friendly due label + tone.
 * tone ∈ 'overdue' | 'today' | 'soon' | 'normal'
 */
export function dueLabel(dueDate, now = new Date()) {
  const diff = dueDaysDiff(dueDate, now);
  if (diff === null) return null;
  if (diff < 0) {
    const n = Math.abs(diff);
    return { text: n === 1 ? 'دیروز' : `${toFa(n)} روز گذشته`, tone: 'overdue', diff };
  }
  if (diff === 0) return { text: 'امروز', tone: 'today', diff };
  if (diff === 1) return { text: 'فردا', tone: 'soon', diff };
  if (diff <= 7) return { text: `${toFa(diff)} روز مانده`, tone: 'soon', diff };
  return { text: formatJalaliShort(dueDate), tone: 'normal', diff };
}

/**
 * Relative Persian label for a past timestamp (created_at, etc.).
 * «امروز» / «دیروز» / «۳ روز پیش»; older than 30 days → absolute Jalali.
 * Do not wrap the result in `.num` (mixed Persian + digits — see KNOWN_ISSUES #18).
 */
export function relativePastFa(iso, now = new Date()) {
  const diff = dueDaysDiff(iso, now);
  if (diff === null) return '';
  if (diff >= 0) return 'امروز';
  const daysAgo = Math.abs(diff);
  if (daysAgo === 1) return 'دیروز';
  if (daysAgo <= 30) return `${toFa(daysAgo)} روز پیش`;
  return formatJalali(iso);
}

function faCount(n, singular, plural) {
  if (n === 1) return `یک ${singular}`;
  return `${toFa(n)} ${plural}`;
}

/** Persian, human-readable duration from milliseconds.
 * @param {number} ms
 * @param {{ maxUnit?: 'days' | 'hours' }} [opts] — `hours` keeps total as hours+minutes (no day conversion).
 */
export function formatDurationFa(ms, { maxUnit = 'days' } = {}) {
  if (!ms || ms < 0) return '۰';
  const totalMin = Math.floor(ms / 60000);
  if (totalMin < 1) return 'کمتر از یک دقیقه';

  let hours;
  let minutes;
  const parts = [];

  if (maxUnit === 'hours') {
    hours = Math.floor(totalMin / 60);
    minutes = totalMin % 60;
  } else {
    const days = Math.floor(totalMin / (60 * 24));
    hours = Math.floor((totalMin % (60 * 24)) / 60);
    minutes = totalMin % 60;
    if (days > 0) parts.push(faCount(days, 'روز', 'روز'));
  }

  if (hours > 0) parts.push(faCount(hours, 'ساعت', 'ساعت'));
  if (minutes > 0) parts.push(faCount(minutes, 'دقیقه', 'دقیقه'));

  if (parts.length === 0) return 'کمتر از یک دقیقه';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} و ${parts[1]}`;
  return `${parts[0]}، ${parts[1]} و ${parts[2]}`;
}

/** Short time only: «۱۴:۳۰». */
export function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${toFa(hh)}:${toFa(mi)}`;
}

/** Strip the `## Log` section from a body string (for task notes). */
export function stripLogFromBody(body) {
  const range = findLogSectionRange(body);
  if (!range) return (body ?? '').replace(/\n{3,}/g, '\n\n').trim();
  const stripped = body.slice(0, range.start) + body.slice(range.end);
  return stripped.replace(/\n{3,}/g, '\n\n').trim();
}

/** Raw markdown lines under `## Log` (including `- ` prefixes). */
export function extractLogRawText(body) {
  const range = findLogSectionRange(body);
  if (!range) return '';
  return body.slice(range.contentStart, range.end).replace(/\s+$/, '');
}

/** Build full body from optional pre-log content + log raw text. */
export function buildBodyWithLog(preLogContent, logRawText) {
  const trimmedPre = (preLogContent ?? '').trim();
  const trimmedLog = (logRawText ?? '').trim();
  if (!trimmedLog) return trimmedPre;
  const logBlock = trimmedLog.startsWith('## Log') ? trimmedLog : `## Log\n${trimmedLog}`;
  if (!trimmedPre) return logBlock;
  return `${trimmedPre}\n\n${logBlock}`;
}

/** Append a structured log line to raw log text. */
export function appendLogLine(logRawText, payload) {
  const stamp = new Date().toISOString();
  const line = `- ${stamp} | ${payload}`;
  const trimmed = (logRawText ?? '').trimEnd();
  return trimmed ? `${trimmed}\n${line}` : line;
}

/** Format a manual work-note log payload (legacy single-text entries). */
export const noteLogPayload = noteLine;

/** Format a structured work entry log payload. */
export const workLogPayload = workEntryLine;

/** Turn a label into a safe-ish markdown filename slug (latin). */
export function slugify(text) {
  const slug = String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[\u0600-\u06FF\s]+/g, '-')
    .replace(/[^\w-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug && slug !== 'task' ? slug : `task-${Date.now()}`;
}
