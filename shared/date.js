/** Shared date helpers (Gregorian storage keys + due-date bucketing). */

/** Local `YYYY-MM-DD` key for an epoch-ms timestamp. */
export function dayKey(ts = Date.now()) {
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Whole-day difference between a YYYY-MM-DD due date and a reference day (local).
 * @param {string} dueDate
 * @param {Date} [now]
 * @returns {number|null}
 */
export function dueDaysDiff(dueDate, now = new Date()) {
  if (!dueDate) return null;
  const s = String(dueDate);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(s);
  if (Number.isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}
