import { useNow } from '../../hooks/useNow.js';
import { formatClock } from '@shared/duration.js';
import { toFa } from '../../lib/format.js';

/**
 * Live-updating elapsed clock since an ISO timestamp.
 * @param {{ since?: string|null, className?: string }} props
 */
export function LiveClock({ since, className = '' }) {
  const active = !!since;
  const now = useNow(1000, active);
  if (!since) return null;
  const start = Date.parse(since);
  const ms = Number.isNaN(start) ? 0 : now - start;
  return <span className={`num ${className}`}>{toFa(formatClock(ms))}</span>;
}
