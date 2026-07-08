import { useEffect } from 'react';
import { Icon } from './Icon.jsx';

/** RTL modal: primary action on the right. Closes on overlay click + Esc. */
export function Modal({ open, onClose, title, children, footer, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="neu-overlay absolute inset-0" onClick={onClose} />
      <div className={`neu-convex modal-shell relative w-full ${maxWidth}`}>
        <div className="modal-header">
          <h3 className="text-title text-[var(--accent-navy)]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="neu-btn nav-icon-btn focus-ring"
            aria-label="بستن"
          >
            <Icon name="times" size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
