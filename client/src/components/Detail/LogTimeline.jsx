import { useMemo, useState } from 'react';
import {
  parseLogFromBody,
  extractLogRawText,
  relativePastFa,
  appendLogLine,
  noteLogPayload,
  workLogPayload,
  buildBodyWithLog,
  stripLogFromBody,
  replaceLogLineAt,
  splitLogLines,
} from '../../lib/format.js';
import { focusStopLine, noteLine } from '@shared/log.js';
import { STATUS, statusBadge } from '../../lib/constants.js';
import { EmptyState } from '../ui/Feedback.jsx';
import { Button } from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { LogEventModal } from './LogEventModal.jsx';
import { AddLogEntryModal } from './AddLogEntryModal.jsx';
import { EditLogEntryModal } from './EditLogEntryModal.jsx';

const HISTORY_OPEN_KEY = 'pm-history-open';

export function readHistoryOpen() {
  try {
    return localStorage.getItem(HISTORY_OPEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeHistoryOpen(open) {
  try {
    localStorage.setItem(HISTORY_OPEN_KEY, open ? '1' : '0');
  } catch {
    /* ignore quota / private mode */
  }
}

function canEditEvent(ev) {
  if (!ev) return false;
  if (ev.kind === 'work' || ev.kind === 'note') return true;
  if (ev.kind === 'focus' && ev.action === 'stopped') return true;
  return false;
}

function timelineDotClass(ev) {
  if (ev.kind === 'focus') return 'timeline-dot focus';
  if (ev.kind === 'note' || ev.kind === 'work') return 'timeline-dot note';
  if (ev.kind === 'status') return `timeline-dot ${statusBadge(ev.to)}`;
  return 'timeline-dot';
}

export function LogTimeline({
  body,
  logRawText,
  onLogChange,
  onAddWork,
  variant = 'inline',
  open: openProp,
  onToggle,
}) {
  const isSide = variant === 'side';
  const [internalOpen, setInternalOpen] = useState(readHistoryOpen);
  const open = openProp ?? internalOpen;
  const [selected, setSelected] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const toggleOpen = () => {
    if (onToggle) {
      onToggle();
      return;
    }
    setInternalOpen((prev) => {
      const next = !prev;
      writeHistoryOpen(next);
      return next;
    });
  };

  const effectiveLog = logRawText ?? extractLogRawText(body);
  const effectiveBody = buildBodyWithLog(stripLogFromBody(body), effectiveLog);

  const events = useMemo(() => {
    const parsed = parseLogFromBody(effectiveBody);
    const lines = splitLogLines(effectiveLog);
    return parsed.map((ev, i) => ({
      ...ev,
      index: i,
      rawLine: lines[i] || '',
    }));
  }, [effectiveBody, effectiveLog]);

  const handleAddEntry = (entry) => {
    setAddOpen(false);
    if (onAddWork) {
      onAddWork(entry);
      return;
    }
    const text = entry.description ? `${entry.title}: ${entry.description}` : entry.title;
    const next = appendLogLine(effectiveLog, noteLogPayload(text));
    onLogChange?.(next);
  };

  const handleEditSave = (patch) => {
    if (!editing) return;
    let payload;
    if (patch.kind === 'work') {
      payload = workLogPayload({
        title: patch.title,
        description: patch.description,
        link: patch.link,
      });
    } else if (patch.kind === 'focus_stop') {
      payload = focusStopLine(patch.text);
    } else {
      payload = noteLine(patch.text);
    }
    const next = replaceLogLineAt(effectiveLog, editing.index, payload);
    setEditing(null);
    onLogChange?.(next);
  };

  const openEdit = (ev) => {
    setSelected(null);
    setEditing(ev);
  };

  // Sort by timestamp desc for display (disk may be newest-first or oldest-first).
  // Keep ev.index as the file-order index for edits.
  const ordered = [...events].sort(
    (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp) || b.index - a.index
  );

  const modals = (
    <>
      <LogEventModal
        event={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
        canEdit={canEditEvent(selected)}
        onEdit={openEdit}
      />
      <AddLogEntryModal open={addOpen} onConfirm={handleAddEntry} onClose={() => setAddOpen(false)} />
      <EditLogEntryModal
        open={!!editing}
        event={editing}
        onConfirm={handleEditSave}
        onClose={() => setEditing(null)}
      />
    </>
  );

  if (isSide && !open) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <button
          type="button"
          onClick={toggleOpen}
          aria-expanded={false}
          aria-controls="task-history-panel"
          title="باز کردن تاریخچه"
          className="flex w-full items-center justify-start gap-2 rounded-lg py-1 text-right focus-ring lg:h-full lg:min-h-[14rem] lg:flex-col lg:items-center lg:justify-start lg:gap-3 lg:py-3"
        >
          <Icon
            name="chevronRight"
            size={16}
            className="hidden shrink-0 text-[var(--text-faint)] lg:block"
          />
          <Icon
            name="chevronDown"
            size={14}
            className="shrink-0 text-[var(--text-faint)] lg:hidden"
          />
          <Icon name="history" size={18} className="hidden shrink-0 text-[var(--text-muted)] lg:block" />
          <span className="text-label text-[var(--text-muted)] lg:[writing-mode:vertical-rl]">
            تاریخچه
          </span>
        </button>
        {modals}
      </div>
    );
  }

  return (
    <div className={isSide ? 'flex min-h-0 flex-1 flex-col' : undefined}>
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-controls="task-history-panel"
        title="بستن تاریخچه"
        className={`flex w-full items-center justify-start gap-2 rounded-lg text-right focus-ring ${isSide ? 'shrink-0' : 'mb-3'}`}
      >
        <span className="text-label text-[var(--text-muted)]">تاریخچه</span>
        <Icon
          name="chevronLeft"
          size={14}
          className="hidden shrink-0 text-[var(--text-faint)] lg:block"
        />
        <Icon
          name="chevronUp"
          size={14}
          className="shrink-0 text-[var(--text-faint)] lg:hidden"
        />
      </button>

      <div
        id="task-history-panel"
        className={
          isSide
            ? 'min-h-0 flex-1 overflow-y-auto pr-1 lg:max-h-[calc(100vh-14rem)]'
            : undefined
        }
      >
        {events.length === 0 ? (
          <div className="py-4">
            <EmptyState
              icon="history"
              title="هنوز رویدادی ثبت نشده"
              description="تغییر وضعیت، سوییچ تمرکز یا «ثبت کار» اولین مرحله را اضافه می‌کند."
            />
          </div>
        ) : (
          <div className="py-3 pr-1">
            <ol className="timeline-spine">
              {ordered.map((ev, i) => (
                <li key={`${ev.timestamp}-${i}`} className="relative mb-4 last:mb-0">
                  <span className={timelineDotClass(ev)} />
                  <div className="neu-flat timeline-card relative">
                    <button
                      type="button"
                      onClick={() => setSelected(ev)}
                      className="w-full min-w-0 pe-10 text-right focus-ring rounded-[inherit]"
                    >
                      <EventCard ev={ev} isLatest={i === 0} />
                    </button>
                    {canEditEvent(ev) && (
                      <button
                        type="button"
                        title="ویرایش"
                        aria-label="ویرایش"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(ev);
                        }}
                        className="absolute left-2 top-2 rounded-lg p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--accent-blue)] focus-ring"
                      >
                        <Icon name="pencil" size={14} />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div
        className={`flex flex-wrap justify-end gap-2 pt-3 ${isSide ? 'mt-3 shrink-0' : 'mt-4'}`}
      >
        <Button variant="secondary" size="sm" onClick={() => setAddOpen(true)}>
          <Icon name="penLine" size={14} />
          ثبت کار
        </Button>
      </div>

      {modals}
    </div>
  );
}

function EventCard({ ev, isLatest }) {
  const meta = relativePastFa(ev.timestamp);

  if (ev.kind === 'status') {
    const from = STATUS[ev.from]?.label || ev.from;
    const to = STATUS[ev.to]?.label || ev.to;
    return (
      <CardShell
        title="تغییر وضعیت"
        isLatest={isLatest}
        meta={meta}
        body={
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className={`badge shrink-0 ${statusBadge(ev.from)}`}>{from}</span>
            <Icon name="arrowLeft" size={12} className="shrink-0 text-[var(--text-faint)]" />
            <span className={`badge shrink-0 ${statusBadge(ev.to)}`}>{to}</span>
          </div>
        }
      />
    );
  }

  if (ev.kind === 'focus') {
    const started = ev.action === 'started';
    return (
      <CardShell
        title={started ? 'شروع تمرکز' : 'توقف تمرکز'}
        titleIcon={started ? 'play' : 'square'}
        titleClass="text-[var(--accent-blue)]"
        isLatest={isLatest}
        meta={meta}
        body={
          !started && ev.note ? (
            <p className="line-clamp-3 break-words whitespace-pre-wrap text-body-sm text-[var(--text-muted)]">
              {ev.note}
            </p>
          ) : null
        }
      />
    );
  }

  if (ev.kind === 'note' || ev.kind === 'work') {
    const title =
      ev.kind === 'work' ? ev.title || 'کار انجام‌شده' : 'کار انجام‌شده';
    const bodyText = ev.kind === 'work' ? ev.description : ev.text;
    const hasLink = ev.kind === 'work' && !!ev.link;

    return (
      <CardShell
        title={title}
        isLatest={isLatest}
        meta={meta}
        trailing={
          hasLink ? (
            <span
              className="inline-flex shrink-0 items-center justify-center rounded-lg p-1 text-[var(--accent-blue)]"
              title="دارای لینک"
              aria-label="دارای لینک"
            >
              <Icon name="link" size={14} />
            </span>
          ) : null
        }
        body={
          bodyText ? (
            <p className="line-clamp-3 break-words whitespace-pre-wrap text-body-sm text-[var(--text-muted)]">
              {bodyText}
            </p>
          ) : null
        }
      />
    );
  }

  return (
    <CardShell
      title={ev.text || 'رویداد'}
      isLatest={isLatest}
      meta={meta}
    />
  );
}

function CardShell({ title, titleIcon, titleClass, isLatest, meta, body, trailing }) {
  return (
    <div className="min-w-0 overflow-hidden">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div
          className={`flex min-w-0 flex-1 items-center gap-1.5 text-body-sm font-medium text-[var(--text-dark)] ${titleClass || ''}`}
        >
          {titleIcon && <Icon name={titleIcon} size={14} className="shrink-0" />}
          <span className="min-w-0 truncate">{title}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {trailing}
          {isLatest && <span className="badge soft-blue">آخرین</span>}
        </div>
      </div>
      {body && <div className="mt-1.5 min-w-0">{body}</div>}
      {meta && (
        <p className="mt-1.5 text-caption text-[var(--text-faint)]">{meta}</p>
      )}
    </div>
  );
}
