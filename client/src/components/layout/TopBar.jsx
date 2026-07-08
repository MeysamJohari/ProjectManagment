import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { useTheme } from '../../hooks/useTheme.js';
import { useAppStore } from '../../store/useAppStore.js';
import { Icon } from '../ui/Icon.jsx';

export function TopBar({ onOpenSearch }) {
  const { theme, toggleTheme } = useTheme();
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        await api.ping();
        if (!cancelled) setStatus('online');
      } catch {
        if (!cancelled) setStatus('offline');
      }
    };
    check();
    const id = setInterval(check, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <header className="neu-convex navbar shrink-0">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleSidebar}
          className="neu-btn nav-icon-btn focus-ring md:hidden"
          aria-label="باز کردن منو"
        >
          <Icon name="menu" size={18} />
        </button>
        <div className="neu-flat nav-logo">
          <Icon name="cube" size={18} />
        </div>
        <div className="leading-tight">
          <p className="text-title text-[var(--accent-navy)]">مدیریت پروژه</p>
          <p className="text-caption text-[var(--text-faint)]">Personal PM</p>
        </div>
      </div>

      <div className="mr-auto flex items-center gap-3 text-body-sm">
        <button
          type="button"
          onClick={onOpenSearch}
          className="neu-btn nav-icon-btn focus-ring hidden sm:inline-flex"
          aria-label="جستجو"
          title="جستجو (Ctrl+K)"
        >
          <Icon name="search" size={18} />
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="neu-btn nav-icon-btn theme-toggle focus-ring"
          aria-label={theme === 'dark' ? 'تم روشن' : 'تم تاریک'}
          title={theme === 'dark' ? 'تم روشن' : 'تم تاریک'}
        >
          <Icon name="moon" className="theme-icon-dark" size={18} />
          <Icon name="sun" className="theme-icon-light" size={18} />
        </button>
        {status === 'online' ? (
          <span className="neu-flat inline-flex items-center gap-1.5 px-3 py-1.5 text-[var(--accent-green)]">
            <Icon name="circleCheck" size={16} />
            متصل ✓
          </span>
        ) : status === 'offline' ? (
          <span className="neu-flat inline-flex items-center gap-1.5 px-3 py-1.5 text-[var(--accent-red)]">
            <Icon name="circleX" size={16} />
            آفلاین ✗
          </span>
        ) : (
          <span className="neu-flat inline-flex items-center gap-1.5 px-3 py-1.5 text-[var(--text-muted)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent-blue)]" />
            در حال بررسی…
          </span>
        )}
      </div>
    </header>
  );
}
