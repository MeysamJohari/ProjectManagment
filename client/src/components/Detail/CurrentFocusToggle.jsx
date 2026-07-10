import { useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { EndFocusModal } from './EndFocusModal.jsx';
import { useCurrent } from '../../hooks/useCurrent.js';
import { useAppStore } from '../../store/useAppStore.js';
import { MAX_CURRENT_FOCUS, FOCUS_LIMIT_MESSAGE_FA } from '@shared/focus.js';
import { Icon } from '../ui/Icon.jsx';

export function CurrentFocusToggle({ path, isCurrent, onChanged }) {
  const currents = useAppStore((s) => s.currents);
  const pushToast = useAppStore((s) => s.pushToast);
  const thisFocus = currents.find((c) => c.path === path);
  const taskTitle = thisFocus?.frontmatter?.title || path;
  const { addFocus, clearFocus, switching } = useCurrent();
  const [endOpen, setEndOpen] = useState(false);

  const atLimit = !isCurrent && currents.length >= MAX_CURRENT_FOCUS;

  const handleStartClick = async () => {
    if (isCurrent) return;
    if (atLimit) {
      pushToast('error', FOCUS_LIMIT_MESSAGE_FA);
      return;
    }
    try {
      await addFocus({ path });
      onChanged?.();
    } catch {
      /* toast already shown in hook */
    }
  };

  const confirmEnd = async (payload) => {
    setEndOpen(false);
    try {
      await clearFocus({ ...payload, path });
      onChanged?.();
    } catch {
      /* toast already shown */
    }
  };

  const skipEndLog = async () => {
    setEndOpen(false);
    try {
      await clearFocus({ path, skip_log: true });
      onChanged?.();
    } catch {
      /* toast already shown */
    }
  };

  if (isCurrent) {
    return (
      <>
        <div className="flex flex-wrap items-center gap-2">
          <div className="neu-concave inline-flex items-center gap-2 px-3 py-2 text-body-sm font-medium text-[var(--accent-blue)]">
            <Icon name="crosshair" size={16} />
            این تسک الان تمرکز شماست
            {currents.length > 1 && (
              <span className="text-[var(--text-muted)]">({currents.length} از {MAX_CURRENT_FOCUS})</span>
            )}
          </div>
          <Button variant="secondary" size="sm" onClick={() => setEndOpen(true)} disabled={switching}>
            <Icon name="square" size={14} />
            پایان تمرکز
          </Button>
        </div>

        <EndFocusModal
          open={endOpen}
          taskTitle={taskTitle}
          onConfirm={confirmEnd}
          onSkipLog={skipEndLog}
          onClose={() => setEndOpen(false)}
        />
      </>
    );
  }

  return (
    <Button variant="primary" onClick={handleStartClick} disabled={switching}>
      <Icon name="crosshair" size={16} />
      {atLimit
        ? 'سقف تمرکز پر است'
        : currents.length > 0
          ? 'افزودن به تمرکزهای فعال'
          : 'این رو الان دارم کار می‌کنم'}
    </Button>
  );
}
