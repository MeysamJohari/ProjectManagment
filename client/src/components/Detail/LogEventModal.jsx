import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { formatDateTime } from '../../lib/format.js';
import { STATUS } from '../../lib/constants.js';

export function LogEventModal({ event, open, onClose }) {
  if (!event) return null;

  const title = eventTitle(event);
  const body = eventBody(event);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={<Button onClick={onClose}>بستن</Button>}
    >
      <div className="space-y-3">
        <p className="text-caption text-[var(--text-faint)] num">{formatDateTime(event.timestamp)}</p>
        {body}
        {event.rawLine && (
          <div className="neu-concave p-3">
            <p className="mb-1 text-label text-[var(--text-faint)]">خط خام</p>
            <p className="whitespace-pre-wrap break-all text-body-sm text-[var(--text-muted)] num" dir="ltr">
              {event.rawLine}
            </p>
          </div>
        )}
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
        <span className="badge soft-blue">{from}</span>
        <span className="text-[var(--text-faint)]">←</span>
        <span className="badge soft-green">{to}</span>
      </div>
    );
  }
  if (ev.kind === 'focus' && ev.action === 'started') {
    return <p className="text-body-sm text-[var(--text-muted)]">تمرکز روی این تسک شروع شد.</p>;
  }
  if (ev.kind === 'focus' && ev.action === 'stopped') {
    return (
      <blockquote className="border-r-2 border-[var(--accent-blue)] pr-3 text-body-sm leading-relaxed text-[var(--text-dark)]">
        {ev.note || '—'}
      </blockquote>
    );
  }
  if (ev.kind === 'note') {
    return (
      <blockquote className="border-r-2 border-[var(--accent-green)] pr-3 text-body-sm leading-relaxed text-[var(--text-dark)]">
        {ev.text || '—'}
      </blockquote>
    );
  }
  if (ev.kind === 'work') {
    return (
      <div className="space-y-2">
        {ev.description && (
          <blockquote className="border-r-2 border-[var(--accent-green)] pr-3 text-body-sm leading-relaxed text-[var(--text-dark)]">
            {ev.description}
          </blockquote>
        )}
        {ev.link && (
          <a
            href={ev.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-body-sm text-[var(--accent-blue)] hover:underline num"
            dir="ltr"
          >
            {ev.link}
          </a>
        )}
      </div>
    );
  }
  return <p className="text-body-sm text-[var(--text-muted)]">{ev.text || '—'}</p>;
}
