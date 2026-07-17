import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayKey, dueDaysDiff } from '../date.js';
import { slugify, slugifyFolderName } from '../slug.js';

test('dayKey formats local YYYY-MM-DD', () => {
  const d = new Date(2026, 6, 12, 15, 30, 0);
  assert.equal(dayKey(d.getTime()), '2026-07-12');
});

test('dueDaysDiff: today / overdue / upcoming', () => {
  const now = new Date(2026, 6, 12, 10, 0, 0);
  assert.equal(dueDaysDiff('2026-07-12', now), 0);
  assert.equal(dueDaysDiff('2026-07-11', now), -1);
  assert.equal(dueDaysDiff('2026-07-14', now), 2);
  assert.equal(dueDaysDiff('', now), null);
});

test('slugify and slugifyFolderName', () => {
  assert.equal(slugify('Hello World'), 'hello-world');
  assert.match(slugifyFolderName(''), /^project-\d+$/);
});
