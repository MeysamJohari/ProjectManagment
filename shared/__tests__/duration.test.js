import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSessions,
  totalFocusMs,
  attributeMsByDay,
  formatDurationMs,
  formatClock,
} from '../duration.js';

const HOUR = 3600000;

function ev(timestamp, action) {
  return { timestamp, kind: 'focus', action };
}

test('computeSessions: one closed session', () => {
  const events = [ev('2026-06-20T09:00:00Z', 'started'), ev('2026-06-20T10:30:00Z', 'stopped')];
  const s = computeSessions(events);
  assert.equal(s.length, 1);
  assert.equal(s[0].ms, 1.5 * HOUR);
  assert.equal(s[0].open, false);
});

test('computeSessions: multiple sessions on same task', () => {
  const events = [
    ev('2026-06-20T09:00:00Z', 'started'),
    ev('2026-06-20T10:00:00Z', 'stopped'),
    ev('2026-06-20T14:00:00Z', 'started'),
    ev('2026-06-20T15:00:00Z', 'stopped'),
  ];
  assert.equal(totalFocusMs(events), 2 * HOUR);
});

test('computeSessions: open session uses now', () => {
  const start = Date.parse('2026-06-20T09:00:00Z');
  const now = start + HOUR;
  const s = computeSessions([ev('2026-06-20T09:00:00Z', 'started')], now);
  assert.equal(s.length, 1);
  assert.equal(s[0].open, true);
  assert.equal(s[0].ms, HOUR);
});

test('computeSessions: stray started closes previous defensively', () => {
  const events = [
    ev('2026-06-20T09:00:00Z', 'started'),
    ev('2026-06-20T10:00:00Z', 'started'),
    ev('2026-06-20T10:30:00Z', 'stopped'),
  ];
  const s = computeSessions(events);
  assert.equal(s.length, 2);
  assert.equal(s[0].ms, HOUR);
  assert.equal(s[1].ms, 0.5 * HOUR);
});

test('computeSessions: newest-first file order still pairs correctly', () => {
  // appendToLog used to prepend; disk order is stopped then started
  const events = [ev('2026-06-20T10:30:00Z', 'stopped'), ev('2026-06-20T09:00:00Z', 'started')];
  const s = computeSessions(events);
  assert.equal(s.length, 1);
  assert.equal(s[0].ms, 1.5 * HOUR);
  assert.equal(s[0].open, false);
});

test('computeSessions: countOpen false ignores orphan started', () => {
  const start = Date.parse('2026-06-20T09:00:00Z');
  const now = start + HOUR;
  const orphan = [ev('2026-06-20T09:00:00Z', 'started')];
  assert.equal(computeSessions(orphan, now, { countOpen: false }).length, 0);
  assert.equal(computeSessions(orphan, now, { countOpen: true }).length, 1);
  assert.equal(totalFocusMs(orphan, now), HOUR);
});

test('computeSessions: ignores non-focus + bad timestamps', () => {
  const events = [
    { timestamp: 'nope', kind: 'focus', action: 'started' },
    { timestamp: '2026-06-20T09:00:00Z', kind: 'note', text: 'x' },
    ev('2026-06-20T09:00:00Z', 'started'),
    ev('2026-06-20T09:30:00Z', 'stopped'),
  ];
  assert.equal(totalFocusMs(events), 0.5 * HOUR);
});

test('attributeMsByDay: session within one day', () => {
  const start = new Date(2026, 5, 20, 9, 0, 0).getTime();
  const end = new Date(2026, 5, 20, 11, 0, 0).getTime();
  const map = attributeMsByDay({ start, end, ms: end - start, open: false });
  assert.deepEqual(Object.keys(map), ['2026-06-20']);
  assert.equal(map['2026-06-20'], 2 * HOUR);
});

test('attributeMsByDay: session crossing local midnight splits', () => {
  const start = new Date(2026, 5, 20, 23, 0, 0).getTime();
  const end = new Date(2026, 5, 21, 1, 0, 0).getTime();
  const map = attributeMsByDay({ start, end, ms: end - start, open: false });
  assert.equal(map['2026-06-20'], HOUR);
  assert.equal(map['2026-06-21'], HOUR);
});

test('formatDurationMs', () => {
  assert.equal(formatDurationMs(0), '0m');
  assert.equal(formatDurationMs(30 * 1000), '<1m');
  assert.equal(formatDurationMs(45 * 60000), '45m');
  assert.equal(formatDurationMs(2 * HOUR), '2h');
  assert.equal(formatDurationMs(2 * HOUR + 15 * 60000), '2h 15m');
});

test('formatClock', () => {
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(65 * 1000), '1:05');
  assert.equal(formatClock(HOUR + 5 * 60000 + 3 * 1000), '1:05:03');
});
