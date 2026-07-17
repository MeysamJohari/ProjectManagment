import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeBodyPreservingLog } from '../lib/files.js';
import { findLogSectionRange } from '../lib/log.js';

test('mergeBodyPreservingLog: keeps existing Log when client omits it', () => {
  const existing = 'Notes here\n\n## Log\n- 2026-01-01T00:00:00Z | focus: started\n';
  const incoming = 'Updated notes';
  const merged = mergeBodyPreservingLog(incoming, existing);
  assert.match(merged, /Updated notes/);
  assert.match(merged, /## Log/);
  assert.match(merged, /focus: started/);
});

test('mergeBodyPreservingLog: does not swallow content after ## Log', () => {
  const existing =
    'Intro\n\n## Log\n- 2026-01-01T00:00:00Z | note: "a"\n\n## Other\nKeep me\n';
  const incoming = 'New intro';
  const merged = mergeBodyPreservingLog(incoming, existing);
  const range = findLogSectionRange(merged);
  assert.ok(range);
  assert.match(merged, /## Log/);
  assert.match(merged, /note: "a"/);
  // Post-Log heading must not be absorbed into the preserved Log slice
  assert.equal(merged.includes('## Other'), false);
});

test('mergeBodyPreservingLog: client Log section wins', () => {
  const existing = '## Log\n- old\n';
  const incoming = 'Body\n\n## Log\n- new line\n';
  const merged = mergeBodyPreservingLog(incoming, existing);
  assert.match(merged, /- new line/);
  assert.equal(merged.includes('- old'), false);
});
