import { useState } from 'react';
import { useToday } from '../../hooks/useToday.js';
import { useAppStore } from '../../store/useAppStore.js';
import { api } from '../../api/client.js';
import { Card, CardBody } from '../ui/Card.jsx';
import { StatusBadge, PriorityBadge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Skeleton, EmptyState } from '../ui/Feedback.jsx';
import { Icon } from '../ui/Icon.jsx';
import { LiveClock } from '../ui/LiveClock.jsx';
import { PomodoroCard } from './PomodoroCard.jsx';
import { toFa, dueLabel, slugify } from '../../lib/format.js';

const INBOX_PATH = '_inbox';

const DUE_TONE_BADGE = {
  overdue: 'soft-red',
  today: 'soft-orange',
  soon: 'soft-blue',
  normal: 'soft-purple',
};

export function TodayView() {
  const { current, overdue, today, upcoming, loading, refresh } = useToday();
  const select = useAppStore((s) => s.select);
  const setView = useAppStore((s) => s.setView);
  const pushToast = useAppStore((s) => s.pushToast);
  const bumpTree = useAppStore((s) => s.bumpTree);

  const [adding, setAdding] = useState(null); // 'project' | 'task' | null
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const open = (path) => select(path);
  const totalCount = overdue.length + today.length + upcoming.length + (current ? 1 : 0);

  const cancelAdd = () => {
    setAdding(null);
    setTitle('');
  };

  const submitCreate = async (e) => {
    e.preventDefault();
    const t = title.trim();
    if (!t || submitting) return;
    setSubmitting(true);
    try {
      if (adding === 'project') {
        const created = await api.createProject({ title: t });
        pushToast('success', 'پروژه ساخته شد.');
        if (created?.path) useAppStore.getState().expandTreePaths([created.path]);
        bumpTree();
        cancelAdd();
        setView('projects');
        select(created?.path || null);
      } else {
        const slug = slugify(t);
        const path = `${INBOX_PATH}/task-${slug}.md`;
        await api.createItem({
          path,
          frontmatter: { title: t, type: 'task', status: 'backlog', priority: 'normal' },
          body: '',
        });
        pushToast('success', 'تسک ساخته شد.');
        useAppStore.getState().expandTreePaths([INBOX_PATH]);
        bumpTree();
        cancelAdd();
        select(path);
        refresh?.();
      }
    } catch (err) {
      pushToast('error', err.message || 'ساخت ناموفق بود.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Skeleton className="mb-4 h-28 w-full" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Icon name="calendarCheck" size={24} className="text-[var(--accent-blue)]" />
        <h1 className="text-display text-[var(--accent-navy)]">امروز</h1>
        <span className="badge soft-blue num">{toFa(totalCount)}</span>
        <div className="ms-auto flex flex-wrap items-center gap-1.5">
          {adding ? (
            <form onSubmit={submitCreate} className="flex flex-wrap items-center gap-1.5">
              <div className="neu-concave min-w-[12rem] flex-1">
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={adding === 'project' ? 'نام پروژه…' : 'عنوان تسک…'}
                  className="!py-1.5 !text-body-sm"
                />
              </div>
              <Button type="submit" size="sm" disabled={!title.trim() || submitting}>
                {submitting ? '…' : adding === 'project' ? 'ساخت پروژه' : 'ساخت تسک'}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={cancelAdd}>
                انصراف
              </Button>
            </form>
          ) : (
            <>
              <Button
                variant="dashed"
                size="sm"
                onClick={() => {
                  setAdding('project');
                  setTitle('');
                }}
              >
                <Icon name="folderPlus" size={16} />
                پروژه
              </Button>
              <Button
                variant="dashed"
                size="sm"
                onClick={() => {
                  setAdding('task');
                  setTitle('');
                }}
              >
                <Icon name="plus" size={16} />
                تسک
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {current ? (
            <Card className="h-full">
              <CardBody>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-1.5 text-body-sm font-medium text-[var(--accent-blue)]">
                      <Icon name="crosshair" size={16} />
                      اکنون روی این کار می‌کنید
                    </div>
                    <h2 className="text-title-lg text-[var(--accent-navy)]">
                      {current.frontmatter?.title || current.path}
                    </h2>
                    {current.since && (
                      <div className="mt-2 inline-flex items-center gap-1.5 text-body-sm text-[var(--text-muted)]">
                        <Icon name="clock" size={14} className="text-[var(--accent-blue)]" />
                        زمان این جلسه:
                        <LiveClock since={current.since} className="text-[var(--accent-navy)]" />
                      </div>
                    )}
                    {current.frontmatter?.last_note && (
                      <p className="neu-concave mt-3 max-h-32 overflow-y-auto whitespace-pre-wrap break-words px-3 py-2 text-body-sm text-[var(--text-muted)]">
                        {current.frontmatter.last_note}
                      </p>
                    )}
                  </div>
                  <Button className="shrink-0 whitespace-nowrap" onClick={() => open(current.path)}>
                    باز کردن
                  </Button>
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card className="h-full">
              <EmptyState
                icon="crosshair"
                title="تمرکزی تنظیم نشده"
                description="یک تسک را باز کنید و روی «این رو الان دارم کار می‌کنم» بزنید."
              />
            </Card>
          )}
        </div>
        <PomodoroCard />
      </div>

      {totalCount === (current ? 1 : 0) ? (
        <Card>
          <EmptyState
            icon="fileText"
            title="تسک زمان‌بندی‌شده‌ای ندارید"
            description="از درخت پروژه یک تسک باز کنید یا مهلت و اولویت تعیین کنید."
            action={
              <Button variant="dashed" onClick={() => setView('projects')}>
                + رفتن به تسک‌ها
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-6">
          <TaskSection
            title="عقب‌افتاده"
            icon="alertTriangle"
            tone="var(--accent-red)"
            tasks={overdue}
            onOpen={open}
          />
          <TaskSection
            title="امروز"
            icon="calendar"
            tone="var(--accent-blue)"
            tasks={today}
            onOpen={open}
          />
          <TaskSection
            title="۷ روز آینده"
            icon="calendarAlt"
            tone="var(--accent-purple)"
            tasks={upcoming}
            onOpen={open}
          />
        </div>
      )}
    </div>
  );
}

function TaskSection({ title, icon, tone, tasks, onOpen }) {
  if (!tasks || tasks.length === 0) return null;
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <Icon name={icon} size={16} style={{ color: tone }} />
        <p className="text-label text-[var(--text-muted)]">{title}</p>
        <span className="badge soft-blue num">{toFa(tasks.length)}</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tasks.map((t) => (
          <TaskCard key={t.path} task={t} onOpen={() => onOpen(t.path)} />
        ))}
      </div>
    </section>
  );
}

function TaskCard({ task, onOpen }) {
  const fm = task.frontmatter || {};
  const projectPath = task.path.includes('/')
    ? task.path.slice(0, task.path.lastIndexOf('/'))
    : '_inbox';
  const due = fm.due_date ? dueLabel(fm.due_date) : null;

  return (
    <button type="button" onClick={onOpen} className="neu-convex stat-card text-right transition-shadow">
      <div className="flex flex-wrap items-center gap-1.5">
        {fm.status && <StatusBadge status={fm.status} />}
        {fm.priority && <PriorityBadge priority={fm.priority} />}
        {due && (
          <span className={`badge ${DUE_TONE_BADGE[due.tone]}`}>
            <Icon name="calendar" size={11} className="me-1" />
            {due.text}
          </span>
        )}
      </div>
      <h3 className="text-title text-[var(--accent-navy)]">{fm.title || task.path}</h3>
      <p className="text-caption text-[var(--text-faint)] num">{projectPath}</p>
      {fm.last_note && (
        <p className="line-clamp-2 text-body-sm text-[var(--text-muted)]">«{fm.last_note}»</p>
      )}
    </button>
  );
}
