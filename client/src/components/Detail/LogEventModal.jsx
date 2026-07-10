import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { formatDateTime, relativePastFa } from '../../lib/format.js';
import { STATUS, statusBadge } from '../../lib/constants.js';

export function LogEventModal({ event, open, onClose, onEdit, canEdit = false }) {
  if (!event) return null;

  const title = eventTitle(event);
  const relative = relativePastFa(event.timestamp);
  const absolute = formatDateTime(event.timestamp);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <p className="text-caption text-[var(--text-faint)]" title={absolute}>
            {relative || absolute}
          </p>
          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Button
                variant="secondary"
                onClick={() => {
                  onEdit?.(event);
                }}
              >
                <Icon name="pencil" size={14} />
                ویرایش
              </Button>
            )}
            <Button onClick={onClose}>بستن</Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-caption text-[var(--text-faint)]">{absolute}</p>
        {eventBody(event)}
      </div>
    </Modal>
  );
}

function eventTitle(ev) {
  if (ev.kind === 'status') return 'تغییر وضعیت';
  if (ev.kind === 'focus' && ev.action === 'started') return 'شروع تمرکز';
  if (ev.kind === 'focus' && ev.action === 'stopped') return 'توقف تمرکز';
  if (ev.kind === 'work') return ev.title || 'کار انجام‌شده';
  if (ev.kind === 'note') return 'ثبت کار انجام‌شده';
  return 'رویداد';
}

function eventBody(ev) {
  if (ev.kind === 'status') {
    const from = STATUS[ev.from]?.label || ev.from;
    const to = STATUS[ev.to]?.label || ev.to;
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className={`badge ${statusBadge(ev.from)}`}>{from}</span>
        <Icon name="arrowLeft" size={14} className="text-[var(--text-faint)]" />
        <span className={`badge ${statusBadge(ev.to)}`}>{to}</span>
      </div>
    );
  }
  if (ev.kind === 'focus' && ev.action === 'started') {
    return (
      <p className="text-body-sm leading-relaxed text-[var(--text-muted)]">
        تمرکز روی این تسک شروع شد.
      </p>
    );
  }
  if (ev.kind === 'focus' && ev.action === 'stopped') {
    return (
      <div className="neu-concave space-y-2 p-4">
        <p className="text-label text-[var(--text-faint)]">یادداشت پایان</p>
        <p className="whitespace-pre-wrap break-words text-body-sm leading-relaxed text-[var(--text-dark)]">
          {ev.note || '—'}
        </p>
      </div>
    );
  }
  if (ev.kind === 'note') {
    return (
      <div className="neu-concave space-y-2 p-4">
        <p className="text-label text-[var(--text-faint)]">متن</p>
        <p className="whitespace-pre-wrap break-words text-body-sm leading-relaxed text-[var(--text-dark)]">
          {ev.text || '—'}
        </p>
      </div>
    );
  }
  if (ev.kind === 'work') {
    return (
      <div className="space-y-3">
        {ev.description ? (
          <div className="neu-concave space-y-2 p-4">
            <p className="text-label text-[var(--text-faint)]">توضیحات</p>
            <p className="whitespace-pre-wrap break-words text-body-sm leading-relaxed text-[var(--text-dark)]">
              {ev.description}
            </p>
          </div>
        ) : (
          <p className="text-body-sm text-[var(--text-muted)]">بدون توضیحات اضافه.</p>
        )}
        {ev.link && (
          <a
            href={ev.link}
            target="_blank"
            rel="noopener noreferrer"
            className="neu-flat flex items-center gap-2 break-all rounded-[var(--radius-md)] px-3 py-2.5 text-body-sm text-[var(--accent-blue)] transition-colors hover:text-[var(--text-dark)] focus-ring"
            dir="ltr"
            onClick={(e) => e.stopPropagation()}
          >
            <Icon name="link" size={14} className="shrink-0" />
            <span className="min-w-0 break-all num">{ev.link}</span>
          </a>
        )}
      </div>
    );
  }
  return (
    <p className="whitespace-pre-wrap break-words text-body-sm text-[var(--text-muted)]">
      {ev.text || '—'}
    </p>
  );
}
