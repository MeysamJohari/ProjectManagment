import { useAppStore } from '../../store/useAppStore.js';
import { Icon } from './Icon.jsx';

const ICONS = {
  success: 'checkCircle',
  warning: 'alertTriangle',
  error: 'xCircle',
  info: 'info',
};

const COLORS = {
  success: 'var(--accent-green)',
  warning: 'var(--accent-orange)',
  error: 'var(--accent-red)',
  info: 'var(--accent-blue)',
};

export function ToastHost() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);

  return (
    <div className="fixed left-4 top-4 z-[60] flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="notif-item">
          <div className="neu-flat notif-ico" style={{ color: COLORS[t.type] || COLORS.info }}>
            <Icon name={ICONS[t.type] || ICONS.info} />
          </div>
          <div className="notif-body flex-1">
            <p>{t.message}</p>
          </div>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            className="neu-btn tree-icon-btn text-[var(--text-faint)]"
            aria-label="بستن"
          >
            <Icon name="times" size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}
