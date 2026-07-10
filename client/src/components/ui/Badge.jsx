import { STATUS, PRIORITY } from '../../lib/constants.js';
import { Icon } from './Icon.jsx';

export function DotBadge({ label, badgeClass, className = '' }) {
  return (
    <span
      className={`badge ${badgeClass} ${className}`}
      title={label}
      aria-label={label}
    >
      <Icon name="circle" size={8} />
      <span className="badge-label" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  const s = STATUS[status];
  if (!s) return null;
  return <DotBadge label={s.label} badgeClass={s.badge} className={className} />;
}

export function PriorityBadge({ priority, className = '' }) {
  const p = PRIORITY[priority];
  if (!p) return null;
  return <DotBadge label={p.label} badgeClass={p.badge} className={className} />;
}
