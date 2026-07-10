// Performance/time analytics engine.
// Reads every task's `## Log`, turns focus events into sessions (shared engine),
// and aggregates them into the numbers the Insights dashboard needs.

import { buildTree, walkTasks } from './tree.js';
import { readItem } from './files.js';
import { parseLogFromBody } from '../../shared/log.js';
import { computeSessions, dayKey } from '../../shared/duration.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function projectOf(relPath) {
  const idx = relPath.indexOf('/');
  return idx === -1 ? '_inbox' : relPath.slice(0, idx);
}

/** Map top-level project path → display title from `_project.md`. */
function buildProjectTitles(treeNodes) {
  const titles = new Map([['_inbox', 'صندوق ورودی']]);
  const visit = (nodes) => {
    for (const n of nodes || []) {
      if (n.type === 'inbox') {
        titles.set('_inbox', n.meta?.title || 'صندوق ورودی');
      } else if (n.type === 'project') {
        titles.set(n.path, n.meta?.title || n.name);
      }
      if (n.children?.length) visit(n.children);
    }
  };
  visit(treeNodes);
  return titles;
}

/** Attribute a session's ms across the 24 hours of the day it touches. */
function attributeMsByHour(session, hist, rangeStart, rangeEnd) {
  let cursor = Math.max(session.start, rangeStart);
  const end = Math.min(session.end, rangeEnd);
  while (cursor < end) {
    const d = new Date(cursor);
    const hour = d.getHours();
    const nextHour = new Date(cursor);
    nextHour.setMinutes(60, 0, 0);
    const segEnd = Math.min(end, nextHour.getTime());
    hist[hour] += segEnd - cursor;
    cursor = segEnd;
  }
}

/**
 * Attribute a clamped session's ms across local days into `perDay`.
 * `perDay` values are `{ focusMs, byTask: Map<path, ms> }` for hover breakdowns.
 */
function accumulateDays(session, perDay, rangeStart, rangeEnd, taskPath) {
  let cursor = Math.max(session.start, rangeStart);
  const end = Math.min(session.end, rangeEnd);
  while (cursor < end) {
    const key = dayKey(cursor);
    const nextMidnight = new Date(cursor);
    nextMidnight.setHours(24, 0, 0, 0);
    const segEnd = Math.min(end, nextMidnight.getTime());
    const segMs = segEnd - cursor;
    let entry = perDay.get(key);
    if (!entry) {
      entry = { focusMs: 0, byTask: new Map() };
      perDay.set(key, entry);
    }
    entry.focusMs += segMs;
    if (taskPath) {
      entry.byTask.set(taskPath, (entry.byTask.get(taskPath) || 0) + segMs);
    }
    cursor = segEnd;
  }
}

/**
 * Compute analytics over a date range.
 * @param {object} opts
 * @param {number} [opts.days=30]  number of days back from today (ignored if from/to set)
 * @param {string} [opts.from]     ISO date/datetime (inclusive)
 * @param {string} [opts.to]       ISO date/datetime (exclusive-ish; defaults to now)
 * @param {number} [opts.now]      epoch ms (for testing)
 */
export async function computeStats({ days = 30, from, to, now = Date.now() } = {}) {
  const rangeEnd = to ? Date.parse(to) : now;
  const rangeStart = from
    ? Date.parse(from)
    : startOfDay(rangeEnd) - (Math.max(1, days) - 1) * DAY_MS;

  const { tree } = await buildTree();
  const projectTitles = buildProjectTitles(tree);
  const taskNodes = walkTasks(tree, () => true);

  const items = await Promise.all(
    taskNodes.map(async (n) => {
      const item = await readItem(n.path);
      return { node: n, item };
    })
  );

  const perDay = new Map();
  const perProject = new Map();
  const perTag = new Map();
  const perTaskMs = new Map();
  const perTaskSessions = new Map();
  const hourHist = new Array(24).fill(0);

  let globalSessions = []; // { start, path } for context-switch analysis
  let totalMs = 0;
  let sessionCount = 0;
  let totalTaskCount = 0;
  let backlogCount = 0;
  let pausedCount = 0;
  let workEntryCount = 0;
  let activeCount = 0;
  let doneCount = 0;
  const activityDays = new Set();
  const estimate = { estimatedMinutes: 0, actualMinutes: 0, taskCount: 0 };
  const titleOf = new Map();

  for (const { node, item } of items) {
    const fm = item?.frontmatter || node.meta || {};
    const path = node.path;
    const title = fm.title || path;
    titleOf.set(path, title);
    const project = projectOf(path);
    const tags = Array.isArray(fm.tags) ? fm.tags : [];

    totalTaskCount += 1;
    if (fm.status === 'backlog') backlogCount += 1;
    if (fm.status === 'paused') pausedCount += 1;
    if (fm.status === 'active') activeCount += 1;

    const doneInRange =
      fm.status === 'done' &&
      fm.completed_at &&
      Date.parse(fm.completed_at) >= rangeStart &&
      Date.parse(fm.completed_at) <= rangeEnd;
    if (doneInRange) {
      doneCount += 1;
      activityDays.add(dayKey(Date.parse(fm.completed_at)));
    }

    const events = parseLogFromBody(item?.body || '');

    for (const ev of events) {
      const evTs = Date.parse(ev?.timestamp);
      if (!ev || Number.isNaN(evTs) || evTs < rangeStart || evTs > rangeEnd) continue;
      if (ev.kind === 'work') {
        workEntryCount += 1;
        activityDays.add(dayKey(evTs));
      }
      if (ev.kind === 'status' && ev.to === 'done') {
        activityDays.add(dayKey(evTs));
      }
    }

    // Only count an open (unstopped) session when this task is still current;
    // orphan `focus: started` after skip_log / status-only clears must not run forever.
    const sessions = computeSessions(events, now, { countOpen: fm.is_current === true });

    let taskMsInRange = 0;
    let taskMsAllTime = 0;
    for (const s of sessions) {
      taskMsAllTime += s.ms;
      const overlapStart = Math.max(s.start, rangeStart);
      const overlapEnd = Math.min(s.end, rangeEnd);
      if (overlapEnd <= overlapStart) continue;

      const clampedMs = overlapEnd - overlapStart;
      taskMsInRange += clampedMs;
      totalMs += clampedMs;
      sessionCount += 1;

      accumulateDays(s, perDay, rangeStart, rangeEnd, path);
      attributeMsByHour(s, hourHist, rangeStart, rangeEnd);
      globalSessions.push({ start: overlapStart, path });
    }

    if (taskMsInRange > 0) {
      perTaskMs.set(path, taskMsInRange);
      perTaskSessions.set(path, (perTaskSessions.get(path) || 0) + 1);
      perProject.set(project, (perProject.get(project) || 0) + taskMsInRange);
      for (const tag of tags) {
        perTag.set(tag, (perTag.get(tag) || 0) + taskMsInRange);
      }
    }

    // Estimate accuracy uses all-time actual time for tasks completed in range.
    if (doneInRange && Number(fm.estimate_minutes) > 0) {
      estimate.estimatedMinutes += Number(fm.estimate_minutes);
      estimate.actualMinutes += Math.round(taskMsAllTime / 60000);
      estimate.taskCount += 1;
    }
  }

  // ── Per-day series filled for every day in the range ─────────────────────
  const daySeries = [];
  const firstDay = startOfDay(rangeStart);
  const CONTRIBUTOR_CAP = 5;
  for (let t = firstDay; t <= rangeEnd; t += DAY_MS) {
    const key = dayKey(t);
    const entry = perDay.get(key);
    const contributors = entry
      ? [...entry.byTask.entries()]
          .map(([taskPath, ms]) => {
            const project = projectOf(taskPath);
            return {
              path: taskPath,
              title: titleOf.get(taskPath) || taskPath,
              project,
              projectTitle: projectTitles.get(project) || project,
              focusMs: ms,
            };
          })
          .sort((a, b) => b.focusMs - a.focusMs)
          .slice(0, CONTRIBUTOR_CAP)
      : [];
    daySeries.push({
      date: key,
      focusMs: entry?.focusMs || 0,
      contributors,
    });
  }

  // ── Current streak: consecutive days with activity (work, done, or focus) ─
  for (const [key, entry] of perDay) {
    if (entry.focusMs > 0) activityDays.add(key);
  }
  let streakDays = 0;
  {
    let cursor = startOfDay(now);
    if (!activityDays.has(dayKey(cursor))) cursor -= DAY_MS; // grace: allow "today not started yet"
    while (activityDays.has(dayKey(cursor))) {
      streakDays += 1;
      cursor -= DAY_MS;
    }
  }

  // ── Context switches: adjacent focus sessions on different tasks ─────────
  globalSessions.sort((a, b) => a.start - b.start);
  let contextSwitches = 0;
  for (let i = 1; i < globalSessions.length; i += 1) {
    if (globalSessions[i].path !== globalSessions[i - 1].path) contextSwitches += 1;
  }

  // ── Most productive hour ────────────────────────────────────────────────
  let peakHour = null;
  let peakHourMs = 0;
  hourHist.forEach((ms, h) => {
    if (ms > peakHourMs) {
      peakHourMs = ms;
      peakHour = h;
    }
  });

  const toSorted = (map, keyName, labelOf) =>
    [...map.entries()]
      .map(([k, ms]) => ({
        [keyName]: k,
        title: labelOf ? labelOf(k) : k,
        focusMs: ms,
      }))
      .sort((a, b) => b.focusMs - a.focusMs);

  const perTask = [...perTaskMs.entries()]
    .map(([path, ms]) => ({
      path,
      title: titleOf.get(path) || path,
      focusMs: ms,
      sessions: perTaskSessions.get(path) || 0,
    }))
    .sort((a, b) => b.focusMs - a.focusMs)
    .slice(0, 10);

  const avgSessionMs = sessionCount > 0 ? Math.round(totalMs / sessionCount) : 0;

  return {
    range: { from: new Date(rangeStart).toISOString(), to: new Date(rangeEnd).toISOString(), days },
    totals: {
      focusMs: totalMs,
      sessionCount,
      avgSessionMs,
      taskCount: perTaskMs.size,
      totalTaskCount,
      backlogCount,
      pausedCount,
      workEntryCount,
      activeCount,
      doneCount,
      contextSwitches,
      streakDays,
      peakHour,
      peakHourMs,
    },
    perDay: daySeries,
    perProject: toSorted(perProject, 'project', (k) => projectTitles.get(k) || k),
    perTag: toSorted(perTag, 'tag'),
    perTask,
    hourHistogram: hourHist,
    estimate,
  };
}
