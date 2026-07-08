import { useEffect, useState } from 'react';
import { Field, Input, Select, AutoResizeTextarea } from '../ui/Input.jsx';
import { JalaliDatePicker } from '../ui/JalaliDatePicker.jsx';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../../lib/constants.js';
import { formatJalali, toFa } from '../../lib/format.js';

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

      <Field
        label="مهلت انجام"
        hint={draft.due_date ? `میلادی ذخیره‌شده: ${draft.due_date}` : 'بدون مهلت'}
      >
        <JalaliDatePicker
          value={draft.due_date || ''}
          onChange={(due_date) => update({ due_date })}
        />
        {draft.due_date ? (
          <span className="mt-1 block text-caption text-[var(--text-faint)] num">
            شمسی: {formatJalali(draft.due_date)}
          </span>
        ) : null}
      </Field>

      <Field
        label="برآورد زمان (دقیقه)"
        hint={draft.estimate_minutes ? `${toFa(draft.estimate_minutes)} دقیقه` : 'اختیاری'}
      >
        <Input
          type="number"
          min="0"
          step="5"
          value={draft.estimate_minutes ?? ''}
          onChange={(e) => update({ estimate_minutes: e.target.value })}
          placeholder="مثلاً ۹۰"
        />
      </Field>

      <Field
        label="برچسب‌ها"
        className="md:col-span-2"
        hint="با ویرگول جدا کنید — مثلاً: مطالعه، شخصی، فوری"
      >
        <Input
          value={draft.tagsText}
          onChange={(e) => update({ tagsText: e.target.value })}
          placeholder="برچسب‌ها…"
        />
      </Field>

      <Field label="یادداشت زمینه" className="md:col-span-2" hint="زمینه‌ی کوتاه برای جلسه‌ی بعدی کار">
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

function parseTags(text) {
  return String(text || '')
    .split(/[،,]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function normalize(fm = {}) {
  const tags = Array.isArray(fm.tags) ? fm.tags : [];
  return {
    title: fm.title || '',
    status: fm.status || 'backlog',
    priority: fm.priority || 'normal',
    due_date: fm.due_date || '',
    estimate_minutes: fm.estimate_minutes ?? '',
    tagsText: tags.join('، '),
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
    tags: parseTags(draft.tagsText),
    last_note: draft.last_note || '',
  };
}

function isDirty(draft, original = {}) {
  const o = normalize(original);
  return (
    draft.title !== o.title ||
    draft.status !== o.status ||
    draft.priority !== o.priority ||
    (draft.due_date || '') !== (o.due_date || '') ||
    String(draft.estimate_minutes ?? '') !== String(o.estimate_minutes ?? '') ||
    draft.tagsText.trim() !== o.tagsText.trim() ||
    (draft.last_note || '') !== (o.last_note || '')
  );
}
