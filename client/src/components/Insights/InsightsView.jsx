import { useState } from 'react';
import { useStats } from '../../hooks/useStats.js';
import { useAppStore } from '../../store/useAppStore.js';
import { api } from '../../api/client.js';
import { Card, CardBody } from '../ui/Card.jsx';
import { Skeleton, EmptyState } from '../ui/Feedback.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Icon } from '../ui/Icon.jsx';
import {
  toFa,
  formatJalaliShort,
  formatDurationFa,
  currentJalaliMonthDays,
} from '../../lib/format.js';

const RANGES = [
  { days: 7, label: '۷ روز' },
  { days: 30, label: '۳۰ روز' },
  { days: 90, label: '۹۰ روز' },
];

const PROJECT_SHOW = 8;
const TASK_SHOW = 10;
const MIN_SHOW = 3;

function displaySlice(items, preferredCap) {
  if (!items?.length) return [];
  const cap = Math.max(MIN_SHOW, preferredCap);
  return items.slice(0, Math.min(cap, items.length));
}

export function InsightsView() {
  const [days, setDays] = useState(30);
  const { stats, loading, error, refresh } = useStats(days);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Icon name="chartLine" size={24} className="text-[var(--accent-blue)]" />
        <h1 className="text-display text-[var(--accent-navy)]">بینش عملکرد</h1>
        <div className="ms-auto flex items-center gap-1.5">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              onClick={() => setDays(r.days)}
              className={`rounded-xl px-3 py-1.5 text-body-sm transition-shadow ${
                days === r.days ? 'neu-concave font-medium text-[var(--accent-navy)]' : 'neu-flat text-[var(--text-muted)]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      ) : error ? (
        <Card>
          <EmptyState
            icon="chartLine"
            title="بارگذاری آمار ناموفق بود"
            description={error.message}
          />
        </Card>
      ) : (
        <StatsContent stats={stats} onResetDone={refresh} />
      )}
    </div>
  );
}

function StatsContent({ stats, onResetDone }) {
  const select = useAppStore((s) => s.select);
  const pushToast = useAppStore((s) => s.pushToast);
  const bumpTree = useAppStore((s) => s.bumpTree);
  const [confirm, setConfirm] = useState(null);
  const [resetting, setResetting] = useState(false);

  if (!stats) return null;
  const t = stats.totals;
  const hasData = t.doneCount > 0 || t.workEntryCount > 0 || t.focusMs > 0;

  const projectItems = displaySlice(stats.perProject, PROJECT_SHOW);
  const taskItems = displaySlice(stats.perTask, TASK_SHOW);

  const runReset = async () => {
    if (!confirm) return;
    setResetting(true);
    try {
      await api.resetStats({ scope: confirm.scope, path: confirm.path });
      setConfirm(null);
      bumpTree();
      try {
        const cur = await api.getCurrent();
        useAppStore.getState().setCurrents(
          Array.isArray(cur.currents) ? cur.currents : cur.current ? [cur.current] : []
        );
      } catch {
        /* ignore */
      }
      await onResetDone?.();
      pushToast('success', 'زمان و تاریخچه پاک شد.');
    } catch (err) {
      pushToast('error', err.message || 'ریست ناموفق بود.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Kpi icon="checkCircle" tone="green" label="تسک انجام‌شده" value={toFa(t.doneCount)} />
        <Kpi icon="penLine" tone="blue" label="ثبت کار" value={toFa(t.workEntryCount)} />
        <Kpi icon="play" tone="orange" label="در جریان" value={toFa(t.activeCount)} />
        <Kpi icon="fire" tone="red" label="روزهای پیاپی" value={`${toFa(t.streakDays)} روز`} numeric={false} />
        <Kpi icon="listCheck" tone="blue" label="کل تسک‌ها" value={toFa(t.totalTaskCount)} />
        <Kpi icon="inbox" tone="orange" label="بک‌لاگ" value={toFa(t.backlogCount)} />
      </div>

      {!hasData ? (
        <Card>
          <EmptyState
            icon="listCheck"
            title="هنوز فعالیتی ثبت نشده"
            description="تسکی را انجام دهید، کار ثبت کنید یا وضعیت را به‌روز کنید تا پیشرفتتان اینجا دیده شود."
          />
        </Card>
      ) : (
        <>
          <Card>
            <CardBody>
              <SectionTitle icon="chartBar" title="زمان تمرکز روزانه" />
              <DailyBars perDay={stats.perDay} />
            </CardBody>
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardBody>
                <SectionTitle icon="folderTree" title="توزیع بین پروژه‌ها" />
                {projectItems.length ? (
                  <DistributionBars
                    items={projectItems}
                    keyName="project"
                    total={t.focusMs}
                    onReset={(item) =>
                      setConfirm({
                        scope: 'project',
                        path: item.project,
                        label: item.title || item.project,
                      })
                    }
                  />
                ) : (
                  <p className="py-6 text-center text-body-sm text-[var(--text-faint)]">
                    داده‌ای برای پروژه ثبت نشده.
                  </p>
                )}
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <SectionTitle icon="tags" title="توزیع بین برچسب‌ها" />
                {stats.perTag.length ? (
                  <DistributionBars items={displaySlice(stats.perTag, PROJECT_SHOW)} keyName="tag" total={t.focusMs} />
                ) : (
                  <p className="py-6 text-center text-body-sm text-[var(--text-faint)]">
                    برچسبی ثبت نشده است.
                  </p>
                )}
              </CardBody>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardBody>
                <SectionTitle icon="listCheck" title="پرکارترین تسک‌ها" />
                <div className="space-y-2">
                  {taskItems.length ? (
                    taskItems.map((task) => (
                    <div
                      key={task.path}
                      className="neu-flat flex w-full items-center gap-2 rounded-xl px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => select(task.path)}
                        className="min-w-0 flex-1 truncate text-right text-body-sm text-[var(--accent-navy)] focus-ring rounded-lg"
                      >
                        {task.title}
                      </button>
                <span className="shrink-0 text-body-sm text-[var(--accent-blue)]">
                        {formatDurationFa(task.focusMs)}
                      </span>
                      <button
                        type="button"
                        title="ریست زمان و تاریخچه"
                        aria-label="ریست"
                        onClick={() =>
                          setConfirm({ scope: 'task', path: task.path, label: task.title })
                        }
                        className="shrink-0 rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-orange)] focus-ring"
                      >
                        <Icon name="redo" size={14} />
                      </button>
                    </div>
                    ))
                  ) : (
                    <p className="py-6 text-center text-body-sm text-[var(--text-faint)]">
                      زمان تمرکزی برای تسک‌ها ثبت نشده.
                    </p>
                  )}
                </div>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <SectionTitle icon="clock" title="ساعات پربازده" />
                <HourHistogram hist={stats.hourHistogram} />
                <EstimateAccuracy estimate={stats.estimate} />
              </CardBody>
            </Card>
          </div>
        </>
      )}

      <Modal
        open={!!confirm}
        onClose={() => !resetting && setConfirm(null)}
        title="ریست زمان و تاریخچه"
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" disabled={resetting} onClick={() => setConfirm(null)}>
              انصراف
            </Button>
            <Button variant="danger" disabled={resetting} onClick={runReset}>
              پاک کردن کامل
            </Button>
          </>
        }
      >
        <p className="text-body-sm text-[var(--text-muted)]">
          تمام تاریخچه و زمان تمرکز برای{' '}
          <span className="font-medium text-[var(--text-dark)]">{confirm?.label}</span>
          {confirm?.scope === 'project' ? ' و همه تسک‌هایش' : ''} برای همیشه از فایل‌ها حذف می‌شود. این
          کار قابل بازگشت نیست.
        </p>
      </Modal>
    </div>
  );
}

function Kpi({ icon, tone, label, value, numeric = true }) {
  return (
    <div className="neu-convex stat-card">
      <div className={`neu-flat stat-icon ${tone}`}>
        <Icon name={icon} size={16} />
      </div>
      <div className={`${numeric ? 'num' : ''} text-title-lg text-[var(--accent-navy)]`}>{value}</div>
      <div className="text-caption text-[var(--text-muted)]">{label}</div>
    </div>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <Icon name={icon} size={16} className="text-[var(--accent-blue)]" />
      <p className="text-label text-[var(--text-muted)]">{title}</p>
    </div>
  );
}

/** Shared hover panel for Insights bar charts (RTL text, appears above the column). */
function ChartTooltip({ children }) {
  return (
    <div
      className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden w-max max-w-[240px] -translate-x-1/2 group-hover:block"
      role="tooltip"
    >
      <div className="neu-convex rounded-xl px-3 py-2 text-right" dir="rtl">
        {children}
      </div>
    </div>
  );
}

function DailyBars({ perDay }) {
  // One column per day of the *current Jalali month*; data stays keyed by
  // Gregorian YYYY-MM-DD (currentJalaliMonthDays maps between the two).
  const monthDays = currentJalaliMonthDays();
  const byDate = new Map(perDay.map((d) => [d.date, d]));
  // Days of the month before the fetched range (e.g. 7-day view) have no data.
  const rangeStartKey = perDay[0]?.date;
  const data = monthDays.map((m) => {
    const entry = byDate.get(m.date);
    return {
      ...m,
      focusMs: entry?.focusMs || 0,
      contributors: entry?.contributors || [],
      outOfRange: rangeStartKey ? m.date < rangeStartKey : false,
    };
  });
  const max = Math.max(1, ...data.map((d) => d.focusMs));
  const hasAny = data.some((d) => d.focusMs > 0);
  if (!hasAny) {
    return (
      <p className="py-6 text-center text-body-sm text-[var(--text-faint)]">
        در این ماه زمان تمرکزی ثبت نشده.
      </p>
    );
  }
  return (
    <div className="overflow-visible pt-14">
      {/* In RTL flex, first child sits on the right → 0 right, max visual left */}
      <div
        className="mb-2 flex items-center justify-between gap-2"
        aria-hidden="true"
      >
        <span className="text-caption text-[var(--text-faint)]">{toFa(0)}</span>
        <span className="text-caption leading-tight text-[var(--text-muted)]">
          {formatDurationFa(max)}
        </span>
      </div>
      {/* RTL flex: day 1 of the Jalali month sits on the right */}
      <div className="flex min-w-0 items-stretch gap-1 overflow-visible">
        {data.map((d) => {
          const pct = d.focusMs > 0 ? Math.max((d.focusMs / max) * 100, 4) : 0;
          const contributors = d.contributors || [];
          return (
            <div
              key={d.date}
              className={`group relative flex min-w-0 flex-1 flex-col overflow-visible ${
                d.isFuture || d.outOfRange ? 'opacity-40' : ''
              }`}
            >
              <div className="neu-concave relative h-[180px] min-h-0 w-full overflow-hidden rounded-md">
                <div
                  className="absolute inset-x-0 bottom-0 rounded-md transition-all"
                  style={{
                    height: `${pct}%`,
                    background: 'var(--gradient-blue)',
                  }}
                />
              </div>
              <span
                className={`num mt-1 block text-center text-[9px] leading-none ${
                  d.isToday
                    ? 'font-bold text-[var(--accent-blue)]'
                    : 'text-[var(--text-faint)]'
                }`}
                aria-hidden="true"
              >
                {toFa(d.day)}
              </span>
              {d.focusMs > 0 && (
                <ChartTooltip>
                  <p className="text-caption text-[var(--accent-navy)]">{formatJalaliShort(d.date)}</p>
                  <p className="mt-0.5 text-body-sm text-[var(--accent-blue)]">
                    {formatDurationFa(d.focusMs)}
                  </p>
                  {contributors.length > 0 && (
                    <ul className="mt-1.5 space-y-1 border-t border-[var(--table-border)] pt-1.5">
                      {contributors.map((c) => (
                        <li key={c.path} className="text-caption text-[var(--text-muted)]">
                          <span className="text-[var(--accent-navy)]">{c.title}</span>
                          <span className="text-[var(--text-faint)]">
                            {' '}
                            ·{' '}
                            {c.project === '_inbox'
                              ? 'صندوق ورودی'
                              : c.projectTitle || c.project}
                          </span>
                          <span className="text-[var(--text-faint)]"> — {formatDurationFa(c.focusMs)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </ChartTooltip>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DistributionBars({ items, keyName, total, onReset }) {
  const max = Math.max(1, ...items.map((i) => i.focusMs));
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const label =
          keyName === 'project'
            ? item.title || (item.project === '_inbox' ? 'صندوق ورودی' : item.project)
            : item[keyName];
        const pct = (item.focusMs / max) * 100;
        const share = total > 0 ? Math.round((item.focusMs / total) * 100) : 0;
        return (
          <div key={item[keyName] || item.path}>
            <div className="mb-1 flex items-center justify-between gap-2 text-body-sm">
              <span className="min-w-0 truncate text-[var(--accent-navy)]">{label}</span>
              <div className="flex shrink-0 items-center gap-1">
                <span className="text-end text-[var(--text-muted)]">
                  <span className="text-[var(--accent-navy)]">
                    {formatDurationFa(item.focusMs, { maxUnit: 'hours' })}
                  </span>
                  <span className="text-[var(--text-faint)]"> ({toFa(share)}٪ از کل)</span>
                </span>
                {onReset && (
                  <button
                    type="button"
                    title="ریست زمان و تاریخچه"
                    aria-label="ریست"
                    onClick={() => onReset(item)}
                    className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--accent-orange)] focus-ring"
                  >
                    <Icon name="redo" size={12} />
                  </button>
                )}
              </div>
            </div>
            <div className="neu-concave h-3 w-full overflow-hidden rounded-full">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, background: 'var(--gradient-orange)' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HourHistogram({ hist }) {
  const max = Math.max(1, ...hist);
  const hasAny = hist.some((ms) => ms > 0);
  if (!hasAny) {
    return (
      <p className="py-6 text-center text-body-sm text-[var(--text-faint)]">
        در این بازه تمرکز ساعتی ثبت نشده.
      </p>
    );
  }
  return (
    <div className="overflow-visible pt-12" dir="ltr">
      <div className="flex h-[100px] items-stretch gap-px">
        {hist.map((ms, h) => {
          const pct = ms > 0 ? Math.max((ms / max) * 100, 3) : 0;
          return (
            <div key={h} className="group relative flex min-w-0 flex-1 flex-col overflow-visible">
              <div className="relative min-h-0 w-full flex-1">
                <div
                  className="absolute inset-x-0 bottom-0 rounded-sm transition-all"
                  style={{
                    height: `${pct}%`,
                    background: 'var(--accent-blue)',
                  }}
                />
              </div>
              {ms > 0 && (
                <ChartTooltip>
                  <p className="text-caption text-[var(--accent-navy)]">ساعت {toFa(h)}</p>
                  <p className="mt-0.5 text-body-sm text-[var(--accent-blue)]">
                    {formatDurationFa(ms)}
                  </p>
                </ChartTooltip>
              )}
              <span className="num mt-1 block text-center text-[9px] leading-none text-[var(--text-faint)]">
                {toFa(h)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EstimateAccuracy({ estimate }) {
  if (!estimate || estimate.taskCount === 0) return null;
  const est = estimate.estimatedMinutes;
  const act = estimate.actualMinutes;
  const ratio = est > 0 ? Math.round((act / est) * 100) : 0;
  return (
    <div className="neu-concave mt-4 flex items-center justify-between gap-2 rounded-xl px-3 py-2">
      <span className="text-body-sm text-[var(--text-muted)]">دقت برآورد ({toFa(estimate.taskCount)} تسک)</span>
      <span className="num text-body-sm text-[var(--accent-navy)]">
        برآورد {toFa(est)} دقیقه · واقعی {toFa(act)} دقیقه · {toFa(ratio)}٪
      </span>
    </div>
  );
}
