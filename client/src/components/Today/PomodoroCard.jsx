import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { Button } from '../ui/Button.jsx';
import { useNow } from '../../hooks/useNow.js';
import { useAppStore } from '../../store/useAppStore.js';
import { toFa } from '../../lib/format.js';
import { formatClock } from '@shared/duration.js';
import { POMODORO, POMODORO_MODE } from '../../lib/constants.js';

const STORAGE_KEY = 'pm-pomodoro';
const MIN = 60000;

function durationFor(mode) {
  if (mode === 'shortBreak') return POMODORO.shortBreak * MIN;
  if (mode === 'longBreak') return POMODORO.longBreak * MIN;
  return POMODORO.work * MIN;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore corrupt state */
  }
  return { mode: 'work', endAt: null, remaining: durationFor('work'), completed: 0 };
}

/**
 * Self-contained Pomodoro timer (client-only, persisted in localStorage).
 * Not tied to the on-disk focus log — a lightweight focus aid.
 */
export function PomodoroCard() {
  const pushToast = useAppStore((s) => s.pushToast);
  const [state, setState] = useState(loadState);
  const running = state.endAt != null;
  const now = useNow(1000, running);
  const firedRef = useRef(false);

  const persist = useCallback((next) => {
    setState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const remainingMs = running ? Math.max(0, state.endAt - now) : state.remaining;

  const advance = useCallback(() => {
    const wasWork = state.mode === 'work';
    const completed = wasWork ? state.completed + 1 : state.completed;
    let nextMode;
    if (wasWork) {
      nextMode = completed % POMODORO.cycle === 0 ? 'longBreak' : 'shortBreak';
    } else {
      nextMode = 'work';
    }
    persist({ mode: nextMode, endAt: null, remaining: durationFor(nextMode), completed });
    pushToast(
      'success',
      wasWork ? 'یک پومودورو کامل شد! زمان استراحت.' : 'استراحت تمام شد — بریم برای تمرکز بعدی.'
    );
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(wasWork ? 'زمان استراحت ☕' : 'زمان تمرکز 🎯');
    }
  }, [state, persist, pushToast]);

  // Fire completion exactly once when the running timer hits zero.
  useEffect(() => {
    if (running && remainingMs <= 0 && !firedRef.current) {
      firedRef.current = true;
      advance();
    }
    if (remainingMs > 0) firedRef.current = false;
  }, [running, remainingMs, advance]);

  const start = () => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
    firedRef.current = false;
    persist({ ...state, endAt: Date.now() + state.remaining });
  };

  const pause = () => {
    persist({ ...state, endAt: null, remaining: Math.max(0, state.endAt - Date.now()) });
  };

  const reset = () => {
    firedRef.current = false;
    persist({ ...state, endAt: null, remaining: durationFor(state.mode) });
  };

  const switchMode = (mode) => {
    firedRef.current = false;
    persist({ ...state, mode, endAt: null, remaining: durationFor(mode) });
  };

  const meta = POMODORO_MODE[state.mode] || POMODORO_MODE.work;
  const total = durationFor(state.mode);
  const progress = total > 0 ? Math.min(100, ((total - remainingMs) / total) * 100) : 0;

  return (
    <div className="neu-convex flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-body-sm font-medium" style={{ color: meta.accent }}>
          <Icon name={meta.icon} size={16} />
          پومودورو — {meta.label}
        </div>
        <span className="badge soft-blue num" title="پومودوروهای کامل‌شده">
          {toFa(state.completed)}
        </span>
      </div>

      <div className="flex items-stretch gap-1.5">
        {Object.entries(POMODORO_MODE).map(([key, m]) => (
          <button
            key={key}
            type="button"
            onClick={() => switchMode(key)}
            className={`flex min-h-0 flex-1 items-center justify-center rounded-xl px-2 py-1.5 text-center text-caption leading-snug transition-shadow ${
              state.mode === key ? 'neu-concave font-medium' : 'neu-flat text-[var(--text-muted)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="neu-concave flex flex-col items-center gap-2 py-4">
        <span className="num text-display" style={{ color: meta.accent }}>
          {toFa(formatClock(remainingMs))}
        </span>
        <div className="neu-concave h-2 w-4/5 overflow-hidden rounded-full">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, background: meta.accent }}
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-2">
        {running ? (
          <Button variant="secondary" size="sm" onClick={pause}>
            <Icon name="pause" size={14} /> مکث
          </Button>
        ) : (
          <Button variant="primary" size="sm" onClick={start}>
            <Icon name="play" size={14} /> شروع
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={reset}>
          <Icon name="redo" size={14} /> بازنشانی
        </Button>
      </div>
    </div>
  );
}
