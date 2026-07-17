import { useEffect, useState } from 'react';

/**
 * Shared 1s ticker: all active useNow(1000) subscribers share one setInterval.
 * Other intervals keep a private timer.
 */

const sharedSubscribers = new Set();
let sharedIntervalId = null;
let sharedNow = Date.now();

function ensureSharedTicker() {
  if (sharedIntervalId) return;
  sharedNow = Date.now();
  sharedIntervalId = setInterval(() => {
    sharedNow = Date.now();
    sharedSubscribers.forEach((cb) => cb(sharedNow));
  }, 1000);
}

function releaseSharedTicker() {
  if (sharedSubscribers.size === 0 && sharedIntervalId) {
    clearInterval(sharedIntervalId);
    sharedIntervalId = null;
  }
}

/**
 * Returns a Date.now() value that updates on an interval.
 * Used by live timers (focus elapsed, Pomodoro). Pass a larger interval when
 * second-level precision is not needed to save renders.
 * @param {number} intervalMs
 * @param {boolean} active  when false, the timer stops ticking
 */
export function useNow(intervalMs = 1000, active = true) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return undefined;

    if (intervalMs === 1000) {
      const cb = (t) => setNow(t);
      sharedSubscribers.add(cb);
      ensureSharedTicker();
      setNow(sharedNow);
      return () => {
        sharedSubscribers.delete(cb);
        releaseSharedTicker();
      };
    }

    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, active]);

  return now;
}
