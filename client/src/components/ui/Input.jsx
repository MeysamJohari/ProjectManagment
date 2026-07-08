import { useEffect, useRef } from 'react';
import { Icon } from './Icon.jsx';

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`field block ${className}`}>
      {label && <span>{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-caption text-[var(--text-faint)]">{hint}</span>}
    </label>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <div className={`neu-concave ${className}`}>
      <input {...props} />
    </div>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <div className={`neu-concave ${className}`}>
      <textarea {...props} />
    </div>
  );
}

/** Textarea that grows with content up to an optional max height, then scrolls. */
export function AutoResizeTextarea({
  className = '',
  value,
  onChange,
  minHeight = 80,
  maxHeight,
  ...props
}) {
  const ref = useRef(null);

  const getMaxHeightPx = () => {
    if (maxHeight == null) return Infinity;
    if (typeof maxHeight === 'number') return maxHeight;
    if (typeof maxHeight === 'string' && maxHeight.endsWith('vh')) {
      const vh = parseFloat(maxHeight);
      return (window.innerHeight * vh) / 100;
    }
    return Infinity;
  };

  const adjustHeight = () => {
    const el = ref.current;
    if (!el) return;

    el.style.height = 'auto';
    const maxPx = getMaxHeightPx();
    const contentHeight = el.scrollHeight;
    const nextHeight = Math.min(Math.max(contentHeight, minHeight), maxPx);

    el.style.height = `${nextHeight}px`;
    el.style.overflowY = contentHeight > maxPx ? 'auto' : 'hidden';
  };

  useEffect(() => {
    adjustHeight();
  }, [value, maxHeight, minHeight]);

  useEffect(() => {
    if (maxHeight == null || typeof maxHeight !== 'string' || !maxHeight.endsWith('vh')) return;
    const onResize = () => adjustHeight();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [value, maxHeight, minHeight]);

  return (
    <div className={`neu-concave ${className}`}>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => {
          onChange?.(e);
          adjustHeight();
        }}
        rows={1}
        style={{ minHeight: `${minHeight}px` }}
        {...props}
      />
    </div>
  );
}

export function Select({ className = '', children, ...props }) {
  return (
    <div className={`neu-concave select-wrap ${className}`}>
      <select {...props}>{children}</select>
      <Icon name="chevronDown" size={11} />
    </div>
  );
}
