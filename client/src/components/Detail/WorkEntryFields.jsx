import { Field, Input, Textarea, Select } from '../ui/Input.jsx';
import { STATUS_OPTIONS, STOP_NOTE_MIN } from '../../lib/constants.js';

const TITLE_MIN = 3;

export function WorkEntryFields({ values, onChange, requireDescription = false, showStatus = false }) {
  const { title, description, link, status } = values;
  const titleOk = title.trim().length >= TITLE_MIN;
  const descOk = !requireDescription || description.trim().length >= STOP_NOTE_MIN;

  return (
    <div className="space-y-4">
      <Field label="عنوان" hint="خلاصه‌ی کوتاه از کاری که انجام شد">
        <Input
          autoFocus
          value={title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="مثلاً: پیاده‌سازی API لاگین"
        />
        <p className={`mt-1.5 text-caption num ${titleOk ? 'text-[var(--text-faint)]' : 'text-[var(--accent-orange)]'}`}>
          {title.trim().length}/{TITLE_MIN} کاراکتر
        </p>
      </Field>

      <Field
        label="توضیحات"
        hint={requireDescription ? `حداقل ${STOP_NOTE_MIN} کاراکتر — برای ادامه‌ی بعدی مفید است` : 'جزئیات بیشتر (اختیاری)'}
      >
        <Textarea
          value={description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="مثلاً: endpoint لاگین را پیاده کردم و تست نوشتم"
          className="min-h-[100px]"
        />
        {requireDescription && (
          <p className={`mt-1.5 text-caption num ${descOk ? 'text-[var(--text-faint)]' : 'text-[var(--accent-orange)]'}`}>
            {description.trim().length}/{STOP_NOTE_MIN} کاراکتر
          </p>
        )}
      </Field>

      <Field label="لینک" hint="مرجع مفید — اختیاری">
        <Input
          dir="ltr"
          value={link}
          onChange={(e) => onChange({ link: e.target.value })}
          placeholder="https://..."
          className="num"
        />
      </Field>

      {showStatus && (
        <Field label="تغییر وضعیت" hint="اختیاری — هنگام پایان تمرکز">
          <Select value={status || ''} onChange={(e) => onChange({ status: e.target.value || undefined })}>
            <option value="">بدون تغییر</option>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
      )}
    </div>
  );
}

export function isWorkEntryValid({ title, description }, { requireDescription = false } = {}) {
  const titleOk = String(title ?? '').trim().length >= TITLE_MIN;
  const descOk = !requireDescription || String(description ?? '').trim().length >= STOP_NOTE_MIN;
  return titleOk && descOk;
}
