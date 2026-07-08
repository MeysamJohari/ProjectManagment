import { useMemo, useState } from 'react';
import { useTree } from '../../hooks/useTree.js';
import { useCurrent } from '../../hooks/useCurrent.js';
import { useAppStore } from '../../store/useAppStore.js';
import { collectTasks } from '../../lib/treeWalk.js';
import { Card, CardBody } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { StatusBadge, PriorityBadge } from '../ui/Badge.jsx';
import { Skeleton, EmptyState } from '../ui/Feedback.jsx';
import { Icon } from '../ui/Icon.jsx';
import { formatJalali, dueLabel } from '../../lib/format.js';
import { PauseNoteModal } from '../Detail/PauseNoteModal.jsx';
import { DetailPanel } from '../Detail/DetailPanel.jsx';
import { VIEWS } from '../../lib/constants.js';

const LAYOUT_KEY = 'pm-tasks-layout';

const DUE_TONE_BADGE = {
  overdue: 'soft-red',
  today: 'soft-orange',
  soon: 'soft-blue',
  normal: 'soft-purple',
};

function loadLayout() {
  try {
    const v = localStorage.getItem(LAYOUT_KEY) || localStorage.getItem('pm-projects-layout');
    return v === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
}

function persistLayout(v) {
  try {
    localStorage.setItem(LAYOUT_KEY, v);
  } catch {
    /* ignore */
  }
}

/** Tasks catalog view (route id still `projects` for store compatibility). */
export function ProjectsView({ selectedPath }) {
  const select = useAppStore((s) => s.select);
  const [layout, setLayout] = useState(loadLayout);

  const setLayoutMode = (mode) => {
    setLayout(mode);
    persistLayout(mode);
  };

  if (selectedPath) {
    return (
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => select(null)}>
            <Icon name="arrowRight" size={14} />
            همه تسک‌ها
          </Button>
          <h1 className="text-display text-[var(--accent-navy)]">{VIEWS.projects}</h1>
        </div>
        <DetailPanel path={selectedPath} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-display text-[var(--accent-navy)]">{VIEWS.projects}</h1>
        <div className="ms-auto flex items-center gap-1.5">
          <button
            type="button"
            title="نمای کارتی"
            onClick={() => setLayoutMode('grid')}
            className={`rounded-xl p-2 transition-shadow ${
              layout === 'grid' ? 'neu-concave text-[var(--accent-navy)]' : 'neu-flat text-[var(--text-muted)]'
            }`}
          >
            <Icon name="cube" size={16} />
          </button>
          <button
            type="button"
            title="نمای فهرستی"
            onClick={() => setLayoutMode('list')}
            className={`rounded-xl p-2 transition-shadow ${
              layout === 'list' ? 'neu-concave text-[var(--accent-navy)]' : 'neu-flat text-[var(--text-muted)]'
            }`}
          >
            <Icon name="listCheck" size={16} />
          </button>
        </div>
      </div>
      <TasksCatalog layout={layout} onOpen={select} />
    </div>
  );
}

function TasksCatalog({ layout, onOpen }) {
  const { tree, loading, error, refresh } = useTree();
  const current = useAppStore((s) => s.current);
  const pushToast = useAppStore((s) => s.pushToast);
  const { switchFocus, switching } = useCurrent();
  const [pauseTarget, setPauseTarget] = useState(null);

  const tasks = useMemo(() => {
    const list = collectTasks(tree);
    return [...list].sort((a, b) => {
      if (a.is_current && !b.is_current) return -1;
      if (!a.is_current && b.is_current) return 1;
      const da = a.created_at || '';
      const db = b.created_at || '';
      return db.localeCompare(da);
    });
  }, [tree]);

  const startWork = async (task) => {
    if (!task?.path) return;
    if (current?.path === task.path) {
      onOpen(task.path);
      return;
    }
    if (current && current.path !== task.path) {
      setPauseTarget(task);
      return;
    }
    try {
      await switchFocus({ path: task.path });
      onOpen(task.path);
    } catch {
      /* toast in hook */
    }
  };

  const confirmPause = async (stop_note) => {
    const target = pauseTarget;
    setPauseTarget(null);
    if (!target) return;
    try {
      await switchFocus({ path: target.path, stop_note });
      onOpen(target.path);
    } catch {
      /* toast in hook */
    }
  };

  if (loading && !tree) {
    return (
      <div className={layout === 'grid' ? 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3' : 'space-y-2'}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className={layout === 'grid' ? 'h-44 w-full' : 'h-14 w-full'} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <EmptyState
          icon="listCheck"
          title="بارگذاری تسک‌ها ناموفق بود"
          description={error.message}
          action={
            <Button variant="secondary" onClick={refresh}>
              تلاش دوباره
            </Button>
          }
        />
      </Card>
    );
  }

  if (!tasks.length) {
    return (
      <Card>
        <EmptyState
          icon="fileText"
          title="هنوز تسکی نیست"
          description="از هدر امروز یا درخت پروژه یک تسک جدید بسازید."
        />
      </Card>
    );
  }

  return (
    <>
      {layout === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tasks.map((t) => (
            <TaskCard
              key={t.path}
              task={t}
              onOpen={() => onOpen(t.path)}
              onStartWork={() => startWork(t)}
              starting={switching}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((t) => (
            <TaskRow
              key={t.path}
              task={t}
              onOpen={() => onOpen(t.path)}
              onStartWork={() => startWork(t)}
              starting={switching}
            />
          ))}
        </div>
      )}

      <PauseNoteModal
        open={!!pauseTarget}
        previousTitle={current?.frontmatter?.title || current?.path || 'تسک فعلی'}
        onConfirm={confirmPause}
        onClose={() => setPauseTarget(null)}
      />
    </>
  );
}

function TaskCard({ task, onOpen, onStartWork, starting }) {
  const due = task.due_date ? dueLabel(task.due_date) : null;
  return (
    <Card className="h-full">
      <CardBody className="flex h-full flex-col">
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-right focus-ring rounded-xl">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-caption text-[var(--accent-blue)]">
              <Icon name="folder" size={12} />
              {task.rootTitle}
            </span>
            {task.is_current && (
              <span className="badge soft-blue">
                <Icon name="crosshair" size={10} className="me-0.5" />
                تمرکز
              </span>
            )}
          </div>
          <h2 className="text-title text-[var(--accent-navy)]">{task.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {task.status && <StatusBadge status={task.status} />}
            {task.priority && <PriorityBadge priority={task.priority} />}
            {due && (
              <span className={`badge ${DUE_TONE_BADGE[due.tone]}`}>
                <Icon name="calendar" size={11} className="me-1" />
                {due.text}
              </span>
            )}
          </div>
          {task.created_at && (
            <p className="mt-2 text-caption text-[var(--text-faint)] num">
              ایجاد: {formatJalali(task.created_at)}
            </p>
          )}
          {task.last_note && (
            <p className="mt-2 line-clamp-2 text-body-sm text-[var(--text-muted)]">«{task.last_note}»</p>
          )}
          {task.tags?.length > 0 && (
            <p className="mt-2 line-clamp-1 text-caption text-[var(--text-faint)]">
              {task.tags.slice(0, 3).join(' · ')}
              {task.tags.length > 3 ? '…' : ''}
            </p>
          )}
        </button>
        <div className="mt-4 flex justify-end">
          <Button size="sm" onClick={onStartWork} disabled={starting}>
            <Icon name="crosshair" size={14} />
            شروع کار
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

function TaskRow({ task, onOpen, onStartWork, starting }) {
  return (
    <div className="neu-flat flex items-center gap-3 rounded-xl px-3 py-2.5">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 text-right focus-ring rounded-lg"
      >
        <Icon name="fileText" size={16} className="shrink-0 text-[var(--text-faint)]" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-caption text-[var(--accent-blue)]">{task.rootTitle}</span>
            {task.is_current && <span className="badge soft-blue">تمرکز</span>}
          </div>
          <span className="block truncate text-body-sm font-medium text-[var(--accent-navy)]">{task.title}</span>
        </div>
        {task.status && <StatusBadge status={task.status} className="shrink-0" />}
        {task.created_at && (
          <span className="ms-auto shrink-0 text-caption text-[var(--text-faint)] num hidden sm:inline">
            {formatJalali(task.created_at)}
          </span>
        )}
      </button>
      <Button size="sm" variant="secondary" onClick={onStartWork} disabled={starting}>
        <Icon name="crosshair" size={14} />
        شروع کار
      </Button>
    </div>
  );
}
