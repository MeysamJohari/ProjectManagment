/**
 * Load persian datepicker deps (jQuery → persian-date → persian-datepicker) once.
 * Scripts live under /vendor/persian-datepicker (copied from local EDU kit).
 */
const BASE = '/vendor/persian-datepicker';

let loadPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-pm-src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === '1') return resolve();
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error(`Failed: ${src}`)));
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.dataset.pmSrc = src;
    s.onload = () => {
      s.dataset.loaded = '1';
      resolve();
    };
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

function loadCss(href) {
  if (document.querySelector(`link[data-pm-href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.pmHref = href;
  document.head.appendChild(link);
}

export function loadPersianDatepicker() {
  if (typeof window !== 'undefined' && window.jQuery?.fn?.persianDatepicker) {
    return Promise.resolve(window.jQuery);
  }
  if (loadPromise) return loadPromise;

  loadCss(`${BASE}/persian-datepicker.min.css`);
  loadPromise = (async () => {
    await loadScript(`${BASE}/jquery-4.0.0.min.js`);
    await loadScript(`${BASE}/persian-date.min.js`);
    await loadScript(`${BASE}/persian-datepicker.min.js`);
    if (!window.jQuery?.fn?.persianDatepicker) {
      throw new Error('persianDatepicker plugin not available');
    }
    return window.jQuery;
  })();

  return loadPromise;
}

/** Convert Gregorian YYYY-MM-DD → unix ms via persian-date (when loaded). */
export function gregorianToUnix(yyyyMmDd) {
  if (!yyyyMmDd || !window.persianDate) return null;
  const m = String(yyyyMmDd).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new window.persianDate([
    Number(m[1]),
    Number(m[2]),
    Number(m[3]),
  ]).toCalendar('gregorian');
  // Input is already gregorian — construct from Date
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return date.getTime();
}

export function unixToGregorianYmd(unix) {
  if (unix == null) return '';
  const d = new Date(Number(unix));
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
