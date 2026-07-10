import { useAppStore } from '../../store/useAppStore.js';
import { Icon } from '../ui/Icon.jsx';
import { LiveClock } from '../ui/LiveClock.jsx';

export function CurrentBanner() {
  const currents = useAppStore((s) => s.currents);
  const select = useAppStore((s) => s.select);
  const count = currents.length;

  return (
    <div className="neu-convex focus-banner">
      <Icon name="crosshair" size={16} className="shrink-0 text-[var(--accent-blue)]" />
      <span className="shrink-0 text-[var(--text-muted)]">
        {count > 1 ? `در حال کار روی (${count}):` : 'در حال کار روی:'}
      </span>
      {count === 0 ? (
        <span className="text-[var(--text-faint)]">چیزی به‌عنوان تمرکز فعلی تنظیم نشده</span>
      ) : (
        <ul className="focus-banner-list">
          {currents.map((c) => (
            <li key={c.path} className="focus-banner-item">
              <button
                type="button"
                onClick={() => select(c.path)}
                className="min-w-0 truncate font-medium text-[var(--accent-navy)] hover:underline"
                title={c.frontmatter?.title || c.path}
              >
                {c.frontmatter?.title || c.path}
              </button>
              {c.since && (
                <span className="neu-concave inline-flex shrink-0 items-center gap-1 px-2 py-0.5 text-caption font-medium text-[var(--accent-blue)]">
                  <Icon name="clock" size={12} />
                  <LiveClock since={c.since} />
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
