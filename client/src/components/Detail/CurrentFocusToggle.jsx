import { useState } from 'react';
import { Button } from '../ui/Button.jsx';
import { PauseNoteModal } from './PauseNoteModal.jsx';
import { EndFocusModal } from './EndFocusModal.jsx';
import { useCurrent } from '../../hooks/useCurrent.js';
import { useAppStore } from '../../store/useAppStore.js';
import { Icon } from '../ui/Icon.jsx';

export function CurrentFocusToggle({ path, isCurrent, onChanged }) {
  const current = useAppStore((s) => s.current);
  const taskTitle = current?.frontmatter?.title || current?.path || path;
  const { switchFocus, clearFocus, switching } = useCurrent();
  const [pauseOpen, setPauseOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);

  const anotherIsCurrent = !!current && current.path !== path && !isCurrent;

  const handleStartClick = async () => {
    if (isCurrent) return;
    if (anotherIsCurrent) {
      setPauseOpen(true);
      return;
    }
    try {
      await switchFocus({ path });
      onChanged?.();
    } catch {
      /* toast already shown in hook */
    }
  };

  const confirmPause = async (stop_note) => {
    setPauseOpen(false);
    try {
      await switchFocus({ path, stop_note });
      onChanged?.();
    } catch {
      /* toast already shown */
    }
  };

  const confirmEnd = async (payload) => {
    setEndOpen(false);
    try {
      await clearFocus(payload);
      onChanged?.();
    } catch {
      /* toast already shown */
    }
  };

  const skipEndLog = async () => {
    setEndOpen(false);
    try {
      await clearFocus({ skip_log: true });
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
    <>
      <Button variant="primary" onClick={handleStartClick} disabled={switching}>
        <Icon name="crosshair" size={16} />
        {anotherIsCurrent ? 'سوییچ تمرکز به این تسک' : 'این رو الان دارم کار می‌کنم'}
      </Button>

      <PauseNoteModal
        open={pauseOpen}
        previousTitle={current?.frontmatter?.title || current?.path || 'تسک فعلی'}
        onConfirm={confirmPause}
        onClose={() => setPauseOpen(false)}
      />
    </>
  );
}
