import { useEffect, useId, useRef } from 'react';
import {
  loadPersianDatepicker,
  unixToGregorianYmd,
} from '../../lib/persianDatepicker.js';
import { Button } from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';

/**
 * Jalali UI for a Gregorian YYYY-MM-DD value (stored as frontmatter due_date).
 * Uses vendor assets under /vendor/persian-datepicker.
 */
export function JalaliDatePicker({ value = '', onChange, placeholder = 'انتخاب تاریخ شمسی' }) {
  const inputRef = useRef(null);
  const pickerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const id = useId();

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    let $input = null;

    loadPersianDatepicker()
      .then(($) => {
        if (cancelled || !inputRef.current) return;
        $input = $(inputRef.current);

        if (pickerRef.current) {
          try {
            pickerRef.current.destroy?.();
          } catch {
            /* ignore */
          }
          pickerRef.current = null;
        }

        const initialUnix = value
          ? (() => {
              const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
              if (!m) return null;
              return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
            })()
          : null;

        $input.persianDatepicker({
          initialValue: !!initialUnix,
          initialValueType: 'gregorian',
          calendarType: 'persian',
          format: 'YYYY/MM/DD',
          autoClose: true,
          observer: true,
          timePicker: { enabled: false },
          toolbox: {
            enabled: true,
            calendarSwitch: { enabled: false },
            todayButton: { enabled: true, text: { fa: 'امروز', en: 'Today' } },
            submitButton: { enabled: false },
          },
          onSelect(unix) {
            const ymd = unixToGregorianYmd(unix);
            onChangeRef.current?.(ymd);
          },
        });

        pickerRef.current = $input.data('datepicker');

        if (initialUnix && pickerRef.current?.setDate) {
          try {
            pickerRef.current.setDate(initialUnix);
          } catch {
            /* ignore */
          }
        }
      })
      .catch((err) => {
        console.error('[JalaliDatePicker]', err);
      });

    return () => {
      cancelled = true;
      try {
        pickerRef.current?.destroy?.();
      } catch {
        /* ignore */
      }
      pickerRef.current = null;
      if ($input) {
        try {
          $input.off();
        } catch {
          /* ignore */
        }
      }
    };
    // Re-init when the control mounts; value sync handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!pickerRef.current || !value) return;
    const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return;
    const unix = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
    try {
      pickerRef.current.setDate?.(unix);
    } catch {
      /* ignore */
    }
  }, [value]);

  const clear = () => {
    onChange?.('');
    if (inputRef.current) inputRef.current.value = '';
    try {
      pickerRef.current?.setDate?.();
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex items-stretch gap-2">
      <div className="neu-concave min-w-0 flex-1">
        <input
          id={id}
          ref={inputRef}
          type="text"
          readOnly
          placeholder={placeholder}
          className="w-full cursor-pointer bg-transparent px-3 py-2 text-body-sm text-[var(--text-dark)] outline-none"
          aria-label={placeholder}
        />
      </div>
      {value ? (
        <Button type="button" variant="ghost" size="sm" onClick={clear} title="پاک کردن مهلت">
          <Icon name="times" size={14} />
        </Button>
      ) : null}
    </div>
  );
}
