import { useAppStore } from '../../store/useAppStore.js';
import { Icon } from '../ui/Icon.jsx';
import { LiveClock } from '../ui/LiveClock.jsx';

export function CurrentBanner() {
  const current = useAppStore((s) => s.current);
  const select = useAppStore((s) => s.select);

  return (
    <div className="neu-convex focus-banner">
      <Icon name="crosshair" size={16} className="shrink-0 text-[var(--accent-blue)]" />
      <span className="text-[var(--text-muted)]">در حال کار روی:</span>
      {current ? (
        <>
          <button
            type="button"
            onClick={() => select(current.path)}
            className="font-medium text-[var(--accent-navy)] hover:underline"
          >
            {current.frontmatter?.title || current.path}
          </button>
          {current.since && (
            <span className="neu-concave ms-auto inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-body-sm font-medium text-[var(--accent-blue)]">
              <Icon name="clock" size={13} />
              <LiveClock since={current.since} />
            </span>
          )}
        </>
      ) : (
        <span className="text-[var(--text-faint)]">چیزی به‌عنوان تمرکز فعلی تنظیم نشده</span>
      )}
    </div>
  );
}
