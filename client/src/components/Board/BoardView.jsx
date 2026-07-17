import { useCallback, useMemo, useState } from 'react';
import { useTree } from '../../hooks/useTree.js';
import { useAppStore } from '../../store/useAppStore.js';
import { api } from '../../api/client.js';
import { collectTasks } from '../../lib/treeWalk.js';
import { STATUS, TAG_BADGE_COLORS } from '../../lib/constants.js';
import { Card } from '../ui/Card.jsx';
import { PriorityBadge } from '../ui/Badge.jsx';
import { Skeleton, EmptyState } from '../ui/Feedback.jsx';
import { Icon } from '../ui/Icon.jsx';

const COLUMN_ORDER = ['backlog', 'active', 'paused', 'done'];

export function BoardView() {
  const { tree, loading, error } = useTree();
  const select = useAppStore((s) => s.select);
  const bumpTree = useAppStore((s) => s.bumpTree);
  const pushToast = useAppStore((s) => s.pushToast);
  const [dragPath, setDragPath] = useState(null);
  const [overColumn, setOverColumn] = useState(null);

  const tasks = useMemo(() => (tree ? collectTasks(tree) : []), [tree]);

  const columns = useMemo(
    () =>
      COLUMN_ORDER.map((status) => ({
        status,
        label: STATUS[status]?.label || status,
        badge: STATUS[status]?.badge || 'soft-slate',
        tasks: tasks.filter((t) => (t.status || 'backlog') === status),
      })),
    [tasks]
  );

  const moveToStatus = useCallback(
    async (path, newStatus, oldStatus) => {
      if (!path || newStatus === oldStatus) return;
      try {
        await api.createItem({ path, frontmatter: { status: newStatus } });
        bumpTree();
        pushToast('success', 'وضعیت به‌روز شد.');
      } catch (err) {
        pushToast('error', err.message || 'تغییر وضعیت ناموفق بود.');
      }
    },
    [bumpTree, pushToast]
  );

  const onDragStart = (e, task) => {
    setDragPath(task.path);
    e.dataTransfer.setData('text/plain', task.path);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setOverColumn(status);
  };

  const onDrop = (e, status) => {
    e.preventDefault();
    const path = e.dataTransfer.getData('text/plain') || dragPath;
    const task = tasks.find((t) => t.path === path);
    setDragPath(null);
    setOverColumn(null);
    if (task) moveToStatus(path, status, task.status || 'backlog');
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMN_ORDER.map((s) => (
          <Skeleton key={s} className="h-96 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <EmptyState icon="columns" title="بارگذاری برد ناموفق بود" description={error.message} />
      </Card>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <Icon name="columns" size={24} className="text-[var(--accent-blue)]" />
        <h1 className="text-display text-[var(--accent-navy)]">برد Kanban</h1>
      </div>
      <p className="mb-4 text-body-sm text-[var(--text-muted)]">
        تسک‌ها را بین ستون‌ها بکشید تا وضعیت عوض شود — تغییر در تاریخچه ثبت می‌شود.
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((col) => (
          <div
            key={col.status}
            className={`neu-concave flex min-h-[320px] flex-col rounded-2xl p-3 transition-shadow ${
              overColumn === col.status ? 'ring-2 ring-[var(--accent-blue)] ring-opacity-40' : ''
            }`}
            onDragOver={(e) => onDragOver(e, col.status)}
            onDragLeave={() => setOverColumn(null)}
            onDrop={(e) => onDrop(e, col.status)}
          >
            <div className="mb-3 flex items-center justify-between gap-2 px-1">
              <span className={`badge ${col.badge}`}>{col.label}</span>
              <span className="num text-caption text-[var(--text-faint)]">{col.tasks.length}</span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
              {col.tasks.length === 0 ? (
                <p className="py-8 text-center text-caption text-[var(--text-faint)]">خالی</p>
              ) : (
                col.tasks.map((task) => (
                  <BoardCard
                    key={task.path}
                    task={task}
                    onOpen={() => select(task.path)}
                    onDragStart={(e) => onDragStart(e, task)}
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BoardCard({ task, onOpen, onDragStart }) {
  const fm = { status: task.status, priority: task.priority };
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="neu-convex cursor-grab p-3 active:cursor-grabbing"
    >
      <button type="button" onClick={onOpen} className="w-full text-right">
        <div className="mb-2 flex flex-wrap gap-1">
          {fm.priority && <PriorityBadge priority={fm.priority} />}
          {task.is_current && (
            <span className="badge soft-blue">
              <Icon name="crosshair" size={10} className="me-1" />
              تمرکز
            </span>
          )}
        </div>
        <p className="text-body-sm font-medium text-[var(--accent-navy)]">{task.title}</p>
        <p className="mt-1 truncate text-caption text-[var(--text-faint)] num">{task.path}</p>
        {task.tags?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {task.tags.slice(0, 3).map((tag, i) => (
              <span key={tag} className={`badge ${TAG_BADGE_COLORS[i % TAG_BADGE_COLORS.length]} text-[10px]`}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </button>
    </div>
  );
}
