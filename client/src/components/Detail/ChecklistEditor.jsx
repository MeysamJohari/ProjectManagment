import { useEffect, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import { Input } from '../ui/Input.jsx';
import { Button } from '../ui/Button.jsx';
import {
  parseChecklistFromBody,
  checklistProgress,
  serializeChecklistLines,
} from '../../lib/checklist.js';
import { toFa } from '../../lib/format.js';

/**
 * Inline checklist editor with progress bar.
 * Reports changes upward; parent persists on Save or auto-save.
 */
export function ChecklistEditor({ body, items: controlledItems, onChange, onAutoSave }) {
  const parsed = parseChecklistFromBody(body || '');
  const [items, setItems] = useState(controlledItems ?? parsed);
  const [newText, setNewText] = useState('');

  useEffect(() => {
    setItems(controlledItems ?? parseChecklistFromBody(body || ''));
  }, [body, controlledItems]);

  const { total, done, pct } = checklistProgress(items);

  const emit = (next, autoSave = false) => {
    setItems(next);
    onChange?.(next);
    if (autoSave) onAutoSave?.(next);
  };

  const toggle = (idx) => {
    const next = items.map((it, i) => (i === idx ? { ...it, checked: !it.checked } : it));
    emit(next, true);
  };

  const remove = (idx) => {
    emit(
      items.filter((_, i) => i !== idx),
      true
    );
  };

  const add = () => {
    const text = newText.trim();
    if (!text) return;
    emit([...items, { text, checked: false }], true);
    setNewText('');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-label text-[var(--text-muted)]">
          <Icon name="listCheck" size={16} className="text-[var(--accent-blue)]" />
          زیرتسک‌ها
        </div>
        {total > 0 && (
          <span className="badge soft-blue num">
            {toFa(done)}/{toFa(total)}
          </span>
        )}
      </div>

      {total > 0 && (
        <div className="neu-concave h-2 w-full overflow-hidden rounded-full">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, background: 'var(--gradient-blue)' }}
          />
        </div>
      )}

      <ul className="space-y-1.5">
        {items.map((it, idx) => (
          <li key={`${idx}-${it.text}`} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggle(idx)}
              className={`neu-btn tree-icon-btn shrink-0 focus-ring ${it.checked ? 'text-[var(--accent-green)]' : ''}`}
              aria-label={it.checked ? 'باز کردن' : 'تیک زدن'}
            >
              <Icon name={it.checked ? 'checkCircle' : 'circle'} size={16} />
            </button>
            <span
              className={`min-w-0 flex-1 text-body-sm ${
                it.checked ? 'text-[var(--text-faint)] line-through' : 'text-[var(--accent-navy)]'
              }`}
            >
              {it.text}
            </span>
            <button
              type="button"
              onClick={() => remove(idx)}
              className="neu-btn tree-icon-btn shrink-0 text-[var(--text-faint)] hover:text-[var(--accent-red)] focus-ring"
              aria-label="حذف"
            >
              <Icon name="times" size={12} />
            </button>
          </li>
        ))}
      </ul>

      <div className="flex gap-2">
        <Input
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="زیرتسک جدید…"
          className="min-w-0 flex-1"
        />
        <Button variant="secondary" size="sm" className="shrink-0 whitespace-nowrap" onClick={add}>
          <Icon name="plus" size={14} />
          افزودن
        </Button>
      </div>
    </div>
  );
}

export { serializeChecklistLines };
