import { useMemo, useState } from 'react';
import {
  parseLogFromBody,
  extractLogRawText,
  formatDateTime,
  appendLogLine,
  noteLogPayload,
  workLogPayload,
  buildBodyWithLog,
  stripLogFromBody,
  replaceLogLineAt,
} from '../../lib/format.js';
import { focusStopLine, noteLine } from '@shared/log.js';
import { STATUS } from '../../lib/constants.js';
import { EmptyState } from '../ui/Feedback.jsx';
import { Button } from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { LogEventModal } from './LogEventModal.jsx';
import { AddLogEntryModal } from './AddLogEntryModal.jsx';
import { EditLogEntryModal } from './EditLogEntryModal.jsx';

function canEditEvent(ev) {
  if (!ev) return false;
  if (ev.kind === 'work' || ev.kind === 'note') return true;
  if (ev.kind === 'focus' && ev.action === 'stopped') return true;
  return false;
}

export function LogTimeline({ body, logRawText, onLogChange, onAddWork, variant = 'inline' }) {
  const isSide = variant === 'side';
  const [selected, setSelected] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const effectiveLog = logRawText ?? extractLogRawText(body);
  const effectiveBody = buildBodyWithLog(stripLogFromBody(body), effectiveLog);

  const events = useMemo(() => {
    const parsed = parseLogFromBody(effectiveBody);
    const lines = effectiveLog.split('\n').filter((l) => l.trim());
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

  // Sort by timestamp desc for display (disk may be newest-first or oldest-first).
  // Keep ev.index as the file-order index for edits.
  const ordered = [...events].sort(
    (a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp) || b.index - a.index
  );

  return (
    <div className={isSide ? 'flex min-h-0 flex-1 flex-col' : undefined}>
      <div className={isSide ? 'shrink-0' : 'mb-3'}>
        <p className="text-label text-[var(--text-muted)]">تاریخچه</p>
      </div>

      <div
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
                  <span
                    className={`timeline-dot ${
                      ev.kind === 'focus'
                        ? 'focus'
                        : ev.kind === 'note' || ev.kind === 'work'
                          ? 'note'
                          : ev.kind === 'status'
                            ? 'status'
                            : ''
                    }`}
                  />
                  <div className="neu-flat timeline-card relative">
                    <button
                      type="button"
                      onClick={() => setSelected(ev)}
                      className="w-full pe-10 text-right focus-ring rounded-[inherit]"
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
                          setEditing(ev);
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

      <LogEventModal event={selected} open={!!selected} onClose={() => setSelected(null)} />
      <AddLogEntryModal open={addOpen} onConfirm={handleAddEntry} onClose={() => setAddOpen(false)} />
      <EditLogEntryModal
        open={!!editing}
        event={editing}
        onConfirm={handleEditSave}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}

function EventCard({ ev, isLatest }) {
  if (ev.kind === 'status') {
    const from = STATUS[ev.from]?.label || ev.from;
    const to = STATUS[ev.to]?.label || ev.to;
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="text-body-sm font-medium text-[var(--text-dark)]">تغییر وضعیت</span>
          {isLatest && <span className="badge soft-blue">آخرین</span>}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-body-sm text-[var(--text-muted)]">
          <span>{from}</span>
          <Icon name="arrowLeft" size={12} />
          <span className="font-medium text-[var(--text-dark)]">{to}</span>
        </div>
        <p className="mt-1.5 text-caption text-[var(--text-faint)]">{formatDateTime(ev.timestamp)}</p>
      </>
    );
  }

  if (ev.kind === 'focus') {
    const started = ev.action === 'started';
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-body-sm font-medium text-[var(--accent-blue)]">
            <Icon name={started ? 'play' : 'square'} size={14} />
            {started ? 'شروع تمرکز' : 'توقف تمرکز'}
          </div>
          {isLatest && <span className="badge soft-blue">آخرین</span>}
        </div>
        {!started && ev.note && (
          <p className="mt-1.5 line-clamp-3 whitespace-pre-wrap text-body-sm text-[var(--text-muted)]">
            «{ev.note}»
          </p>
        )}
        <p className="mt-1.5 text-caption text-[var(--text-faint)]">{formatDateTime(ev.timestamp)}</p>
      </>
    );
  }

  if (ev.kind === 'note' || ev.kind === 'work') {
    return (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="text-body-sm font-medium text-[var(--text-dark)]">
            {ev.kind === 'work' ? ev.title || 'کار انجام‌شده' : 'کار انجام‌شده'}
          </span>
          {isLatest && <span className="badge soft-blue">آخرین</span>}
        </div>
        <p className="mt-1.5 line-clamp-4 whitespace-pre-wrap text-body-sm text-[var(--text-muted)]">
          {ev.kind === 'work' ? ev.description : ev.text}
        </p>
        {ev.kind === 'work' && ev.link && (
          <p className="mt-1 truncate text-caption text-[var(--accent-blue)] num" dir="ltr">
            {ev.link}
          </p>
        )}
        <p className="mt-1.5 text-caption text-[var(--text-faint)]">{formatDateTime(ev.timestamp)}</p>
      </>
    );
  }

  return (
    <>
      <p className="text-body-sm text-[var(--text-dark)]">{ev.text || 'رویداد'}</p>
      <p className="mt-1 text-caption text-[var(--text-faint)]">{formatDateTime(ev.timestamp)}</p>
    </>
  );
}
