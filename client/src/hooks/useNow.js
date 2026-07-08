import { useEffect, useState } from 'react';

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
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, active]);

  return now;
}
