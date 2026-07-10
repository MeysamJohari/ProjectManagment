import { useMemo, useState } from 'react';
import { useTree } from '../../hooks/useTree.js';
import { useCurrent } from '../../hooks/useCurrent.js';
import { useAppStore } from '../../store/useAppStore.js';
import { collectTasks, collectAllTags } from '../../lib/treeWalk.js';
import { Card, CardBody } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';
import { Select } from '../ui/Input.jsx';
import { StatusBadge, PriorityBadge } from '../ui/Badge.jsx';
import { Skeleton, EmptyState } from '../ui/Feedback.jsx';
import { Icon } from '../ui/Icon.jsx';
import { formatJalali, dueLabel, relativePastFa } from '../../lib/format.js';
import { DetailPanel } from '../Detail/DetailPanel.jsx';
import { DUE_TONE_BADGE, STATUS_OPTIONS, TAG_BADGE_COLORS, VIEWS } from '../../lib/constants.js';
import { MAX_CURRENT_FOCUS, FOCUS_LIMIT_MESSAGE_FA } from '@shared/focus.js';

const LAYOUT_KEY = 'pm-tasks-layout';
const STATUS_FILTER_ALL = 'all';

function tagBadgeClass(index) {
  return TAG_BADGE_COLORS[index % TAG_BADGE_COLORS.length];
}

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

  return <TasksCatalog onOpen={select} />;
}

function TasksCatalog({ onOpen }) {
  const { tree, loading, error, refresh } = useTree();
  const currents = useAppStore((s) => s.currents);
  const pushToast = useAppStore((s) => s.pushToast);
  const { addFocus, switching } = useCurrent();
  const [layout, setLayout] = useState(loadLayout);
  const [statusFilter, setStatusFilter] = useState(STATUS_FILTER_ALL);
  const [tagFilter, setTagFilter] = useState('');

  const setLayoutMode = (mode) => {
    setLayout(mode);
    persistLayout(mode);
  };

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

  const allTags = useMemo(() => (tree ? collectAllTags(tree) : []), [tree]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== STATUS_FILTER_ALL && (t.status || 'backlog') !== statusFilter) {
        return false;
      }
      if (tagFilter && !(t.tags || []).includes(tagFilter)) {
        return false;
      }
      return true;
    });
  }, [tasks, statusFilter, tagFilter]);

  const startWork = async (task) => {
    if (!task?.path) return;
    if (task.is_current || currents.some((c) => c.path === task.path)) {
      onOpen(task.path);
      return;
    }
    if (currents.length >= MAX_CURRENT_FOCUS) {
      pushToast('error', FOCUS_LIMIT_MESSAGE_FA);
      return;
    }
    try {
      await addFocus({ path: task.path });
      onOpen(task.path);
    } catch {
      /* toast in hook */
    }
  };

  const filterActive = statusFilter !== STATUS_FILTER_ALL || !!tagFilter;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-display text-[var(--accent-navy)]">{VIEWS.projects}</h1>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="فیلتر وضعیت">
          <FilterChip
            active={statusFilter === STATUS_FILTER_ALL}
            onClick={() => setStatusFilter(STATUS_FILTER_ALL)}
          >
            همه
          </FilterChip>
          {STATUS_OPTIONS.map((o) => (
            <FilterChip
              key={o.value}
              active={statusFilter === o.value}
              onClick={() => setStatusFilter(o.value)}
            >
              {o.label}
            </FilterChip>
          ))}
        </div>

        {allTags.length > 0 && (
          <Select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="min-w-[8.5rem]"
            aria-label="فیلتر برچسب"
          >
            <option value="">همه برچسب‌ها</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </Select>
        )}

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

      <TasksCatalogBody
        layout={layout}
        loading={loading}
        error={error}
        refresh={refresh}
        tasks={tasks}
        filteredTasks={filteredTasks}
        filterActive={filterActive}
        onClearFilters={() => {
          setStatusFilter(STATUS_FILTER_ALL);
          setTagFilter('');
        }}
        onOpen={onOpen}
        onStartWork={startWork}
        starting={switching}
      />
    </div>
  );
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-2.5 py-1 text-caption transition-shadow ${
        active
          ? 'neu-concave font-medium text-[var(--accent-navy)]'
          : 'neu-flat text-[var(--text-muted)]'
      }`}
    >
      {children}
    </button>
  );
}

function TasksCatalogBody({
  layout,
  loading,
  error,
  refresh,
  tasks,
  filteredTasks,
  filterActive,
  onClearFilters,
  onOpen,
  onStartWork,
  starting,
}) {
  if (loading && tasks.length === 0) {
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

  if (!filteredTasks.length) {
    return (
      <Card>
        <EmptyState
          icon="filter"
          title="تسکی با این فیلتر نیست"
          description="وضعیت یا برچسب دیگری را امتحان کنید."
          action={
            filterActive ? (
              <Button variant="secondary" onClick={onClearFilters}>
                پاک کردن فیلتر
              </Button>
            ) : null
          }
        />
      </Card>
    );
  }

  return (
    <>
      {layout === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTasks.map((t) => (
            <TaskCard
              key={t.path}
              task={t}
              onOpen={() => onOpen(t.path)}
              onStartWork={() => onStartWork(t)}
              starting={starting}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTasks.map((t) => (
            <TaskRow
              key={t.path}
              task={t}
              onOpen={() => onOpen(t.path)}
              onStartWork={() => onStartWork(t)}
              starting={starting}
            />
          ))}
        </div>
      )}
    </>
  );
}

function TaskCard({ task, onOpen, onStartWork, starting }) {
  const due = task.due_date ? dueLabel(task.due_date) : null;
  const tags = Array.isArray(task.tags) ? task.tags.filter(Boolean) : [];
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
            <p
              className="mt-2 text-caption text-[var(--text-faint)]"
              title={formatJalali(task.created_at)}
            >
              ایجاد: {relativePastFa(task.created_at)}
            </p>
          )}
          {task.last_note && (
            <p className="mt-2 line-clamp-2 text-body-sm text-[var(--text-muted)]">«{task.last_note}»</p>
          )}
        </button>
        {tags.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
            {tags.map((tag, i) => (
              <span key={`${tag}-${i}`} className={`badge ${tagBadgeClass(i)}`}>
                {tag}
              </span>
            ))}
          </div>
        )}
        <div className={`flex justify-end ${tags.length > 0 ? 'mt-3' : 'mt-4'}`}>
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
          <span
            className="ms-auto shrink-0 text-caption text-[var(--text-faint)] hidden sm:inline"
            title={formatJalali(task.created_at)}
          >
            ایجاد: {relativePastFa(task.created_at)}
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
