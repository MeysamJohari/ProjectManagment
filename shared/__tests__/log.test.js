import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseLogLine,
  parseLogFromBody,
  findLogSectionRange,
  workEntryLine,
  focusStopLine,
  replaceLogLineAt,
  clearLogSectionContent,
} from '../log.js';

test('parseLogLine: status change', () => {
  const ev = parseLogLine('- 2026-06-20T14:30:00Z | status: active → paused');
  assert.deepEqual(ev, { timestamp: '2026-06-20T14:30:00Z', kind: 'status', from: 'active', to: 'paused' });
});

test('parseLogLine: focus started/stopped', () => {
  assert.deepEqual(parseLogLine('- 2026-06-21T09:00:00Z | focus: started'), {
    timestamp: '2026-06-21T09:00:00Z',
    kind: 'focus',
    action: 'started',
  });
  const stop = parseLogLine('- 2026-06-21T12:15:00Z | focus: stopped | "done for now"');
  assert.equal(stop.kind, 'focus');
  assert.equal(stop.action, 'stopped');
  assert.equal(stop.note, 'done for now');
});

test('parseLogLine: work entry with link round-trips', () => {
  const line = workEntryLine({ title: 'Wrote API', description: 'stats route', link: 'http://x' });
  const ev = parseLogLine(`- 2026-06-21T12:15:00Z | ${line}`);
  assert.equal(ev.kind, 'work');
  assert.equal(ev.title, 'Wrote API');
  assert.equal(ev.description, 'stats route');
  assert.equal(ev.link, 'http://x');
});

test('parseLogLine: work title stays non-greedy when link present', () => {
  const raw =
    '- 2026-07-10T12:00:00Z | work: "headroom" | "compress tokens for LLM" | link:"https://github.com/headroomlabs-ai/headroom"';
  const ev = parseLogLine(raw);
  assert.equal(ev.kind, 'work');
  assert.equal(ev.title, 'headroom');
  assert.equal(ev.description, 'compress tokens for LLM');
  assert.equal(ev.link, 'https://github.com/headroomlabs-ai/headroom');
});

test('workEntryLine: newlines in description collapse to one physical line', () => {
  const line = workEntryLine({
    title: 'تغییرات ساختاری',
    description: 'لیدهایی که جنریت میشد\nکیفیت نداشت',
  });
  assert.equal(line.includes('\n'), false);
  const ev = parseLogLine(`- 2026-07-10T12:00:00Z | ${line}`);
  assert.equal(ev.kind, 'work');
  assert.equal(ev.title, 'تغییرات ساختاری');
  assert.equal(ev.description, 'لیدهایی که جنریت میشد کیفیت نداشت');
});

test('parseLogLine: recovers work entry with unclosed description quote', () => {
  const raw =
    '- 2026-07-10T12:00:00Z | work: "تغییرات ساختاری" | "لیدهایی که جنریت میشد کیفیت نداشت';
  const ev = parseLogLine(raw);
  assert.equal(ev.kind, 'work');
  assert.equal(ev.title, 'تغییرات ساختاری');
  assert.equal(ev.description, 'لیدهایی که جنریت میشد کیفیت نداشت');
});

test('parseLogFromBody: rejoins wrapped work description across physical lines', () => {
  const body = [
    '## Log',
    '- 2026-07-10T12:00:00Z | work: "تغییرات ساختاری" | "لیدهایی که جنریت میشد',
    'کیفیت نداشت و مثلا ایمیل یا هیچ راه تماسی نبود"',
    '- 2026-07-10T11:00:00Z | focus: started',
  ].join('\n');
  const parsed = parseLogFromBody(body);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].kind, 'work');
  assert.equal(parsed[0].title, 'تغییرات ساختاری');
  assert.match(parsed[0].description, /کیفیت نداشت/);
  assert.equal(parsed[1].kind, 'focus');
});

test('parseLogLine: quotes in notes are sanitised, not broken', () => {
  const line = focusStopLine('he said "hi"');
  const ev = parseLogLine(`- 2026-06-21T12:15:00Z | ${line}`);
  assert.equal(ev.action, 'stopped');
  assert.equal(ev.note, "he said 'hi'");
});

test('parseLogLine: empty → null, unknown → kept', () => {
  assert.equal(parseLogLine('   '), null);
  assert.equal(parseLogLine('- 2026 | mystery: x').kind, 'unknown');
});

test('findLogSectionRange: does not stop at end-of-line (rule J)', () => {
  const body = '# Notes\n\nsome text\n\n## Log\n- 2026-06-20T10:00:00Z | focus: started\n- 2026-06-20T11:00:00Z | focus: stopped | "x"\n';
  const range = findLogSectionRange(body);
  assert.ok(range);
  const parsed = parseLogFromBody(body);
  assert.equal(parsed.length, 2);
});

test('parseLogFromBody: stops at next heading', () => {
  const body = '## Log\n- 2026-06-20T10:00:00Z | focus: started\n\n## Other\nnot a log line';
  const parsed = parseLogFromBody(body);
  assert.equal(parsed.length, 1);
});

test('parseLogFromBody: no log section → empty', () => {
  assert.deepEqual(parseLogFromBody('# just a title'), []);
  assert.deepEqual(parseLogFromBody(''), []);
});

test('replaceLogLineAt: rewrites payload, keeps timestamp', () => {
  const raw =
    '- 2026-06-21T12:15:00Z | work: "old" | "desc"\n- 2026-06-21T13:00:00Z | focus: started';
  const next = replaceLogLineAt(raw, 0, workEntryLine({ title: 'new', description: 'x' }));
  const ev = parseLogLine(next.split('\n')[0]);
  assert.equal(ev.title, 'new');
  assert.equal(ev.timestamp, '2026-06-21T12:15:00Z');
});

test('clearLogSectionContent: keeps heading, drops lines', () => {
  const body = '# Notes\n\n## Log\n- 2026-06-20T10:00:00Z | focus: started\n\n## Other\nx';
  const cleared = clearLogSectionContent(body);
  assert.match(cleared, /## Log/);
  assert.equal(parseLogFromBody(cleared).length, 0);
  assert.match(cleared, /## Other/);
});
