import { Icon } from './Icon.jsx';

export function Skeleton({ className = '', style }) {
  return <div className={`skeleton-pulse rounded-[var(--radius-sm)] ${className}`} style={style} />;
}

export function Spinner({ size = 20, className = '' }) {
  return (
    <span
      className={`spinner-neu ${className}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label="در حال بارگذاری"
    />
  );
}

export function EmptyState({ icon = 'info', title, description, action }) {
  const iconName = typeof icon === 'string' ? icon : 'info';

  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="neu-flat stat-icon blue">
        <Icon name={iconName} size={26} />
      </span>
      <div>
        <p className="text-title text-[var(--accent-navy)]">{title}</p>
        {description && (
          <p className="mt-1 text-body-sm text-[var(--text-muted)]">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
