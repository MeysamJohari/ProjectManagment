import { useEffect, useRef, useState } from 'react';
import { Field, Input, Select, AutoResizeTextarea } from '../ui/Input.jsx';
import { JalaliDatePicker } from '../ui/JalaliDatePicker.jsx';
import { STATUS_OPTIONS, PRIORITY_OPTIONS, TAG_BADGE_COLORS } from '../../lib/constants.js';

/**
 * Editable frontmatter fields: title, status, priority, due_date,
 * estimate_minutes, tags, last_note.
 * Controlled via a local draft + reports its value & dirty state upward.
 */
export function FrontmatterEditor({ frontmatter, onChange }) {
  const [draft, setDraft] = useState(() => normalize(frontmatter));

  // Resync when a different item is loaded.
  useEffect(() => {
    setDraft(normalize(frontmatter));
  }, [frontmatter]);

  const update = (patch) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onChange?.(toPayload(next), isDirty(next, frontmatter));
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Field label="عنوان" className="md:col-span-2">
        <Input
          value={draft.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder="عنوان تسک را وارد کنید"
        />
      </Field>

      <Field label="وضعیت">
        <Select value={draft.status} onChange={(e) => update({ status: e.target.value })}>
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="اولویت">
        <Select value={draft.priority} onChange={(e) => update({ priority: e.target.value })}>
          {PRIORITY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="مهلت انجام" hint={draft.due_date || undefined}>
        <JalaliDatePicker
          value={draft.due_date || ''}
          onChange={(due_date) => update({ due_date })}
        />
      </Field>

      <Field label="برآورد زمان (دقیقه)">
        <Input
          type="number"
          min="0"
          step="5"
          value={draft.estimate_minutes ?? ''}
          onChange={(e) => update({ estimate_minutes: e.target.value })}
          placeholder="مثلاً ۹۰"
        />
      </Field>

      <Field label="برچسب‌ها" className="md:col-span-2">
        <TagChipInput
          tags={draft.tags}
          onChange={(tags) => update({ tags })}
          placeholder="با اینتر از هم جدا کنید"
        />
      </Field>

      <Field label="یادداشت زمینه" className="md:col-span-2">
        <AutoResizeTextarea
          value={draft.last_note || ''}
          onChange={(e) => update({ last_note: e.target.value })}
          placeholder="مثلاً: منتظر بررسی طراحی"
          maxHeight={160}
        />
      </Field>
    </div>
  );
}

/** Chip input: Enter commits a tag; Backspace on empty input removes the last; × removes a chip. */
function TagChipInput({ tags, onChange, placeholder }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  const commit = () => {
    const next = text.trim();
    if (!next) return;
    if (!tags.includes(next)) {
      onChange([...tags, next]);
    }
    setText('');
  };

  const removeAt = (index) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
      return;
    }
    if (e.key === 'Backspace' && !text && tags.length > 0) {
      e.preventDefault();
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div
      className="neu-concave tag-chip-input flex flex-wrap items-center gap-1.5"
      onClick={() => inputRef.current?.focus()}
      role="group"
      aria-label="برچسب‌ها"
    >
      {tags.map((tag, i) => (
        <span key={`${tag}-${i}`} className={`badge ${TAG_BADGE_COLORS[i % TAG_BADGE_COLORS.length]}`}>
          {tag}
          <button
            type="button"
            className="tag-chip-remove"
            aria-label={`حذف ${tag}`}
            onClick={(e) => {
              e.stopPropagation();
              removeAt(i);
            }}
          >
            ×
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={tags.length === 0 ? placeholder : ''}
      />
    </div>
  );
}

function normalize(fm = {}) {
  const tags = Array.isArray(fm.tags) ? fm.tags.filter(Boolean) : [];
  return {
    title: fm.title || '',
    status: fm.status || 'backlog',
    priority: fm.priority || 'normal',
    due_date: fm.due_date || '',
    estimate_minutes: fm.estimate_minutes ?? '',
    tags,
    last_note: fm.last_note || '',
  };
}

/** Convert the editor draft into a frontmatter payload for the API. */
function toPayload(draft) {
  const estimate =
    draft.estimate_minutes === '' || draft.estimate_minutes == null
      ? undefined
      : Number(draft.estimate_minutes);
  return {
    title: draft.title,
    status: draft.status,
    priority: draft.priority,
    due_date: draft.due_date || '',
    estimate_minutes: Number.isFinite(estimate) ? estimate : '',
    tags: Array.isArray(draft.tags) ? draft.tags.filter(Boolean) : [],
    last_note: draft.last_note || '',
  };
}

function tagsEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  return a.every((t, i) => t === b[i]);
}

function isDirty(draft, original = {}) {
  const o = normalize(original);
  return (
    draft.title !== o.title ||
    draft.status !== o.status ||
    draft.priority !== o.priority ||
    (draft.due_date || '') !== (o.due_date || '') ||
    String(draft.estimate_minutes ?? '') !== String(o.estimate_minutes ?? '') ||
    !tagsEqual(draft.tags, o.tags) ||
    (draft.last_note || '') !== (o.last_note || '')
  );
}
