// Persian labels + neumorphic badge class maps (semantic soft-* colors).
// Rule: any UI that represents a status MUST use STATUS[status].badge
// (StatusBadge, timeline dots, log modal chips). Never hardcode soft-*.

export const STATUS = {
  active: { label: 'فعال', badge: 'soft-blue' },
  paused: { label: 'متوقف', badge: 'soft-orange' },
  done: { label: 'انجام‌شده', badge: 'soft-green' },
  backlog: { label: 'بک‌لاگ', badge: 'soft-slate' },
};

/** soft-* class for a status key; unknown → soft-slate. */
export function statusBadge(status) {
  return STATUS[status]?.badge || 'soft-slate';
}

export const STATUS_OPTIONS = [
  { value: 'active', label: 'فعال' },
  { value: 'paused', label: 'متوقف' },
  { value: 'done', label: 'انجام‌شده' },
  { value: 'backlog', label: 'بک‌لاگ' },
];

export const PRIORITY = {
  today: { label: 'امروز', badge: 'soft-red' },
  high: { label: 'بالا', badge: 'soft-red' },
  normal: { label: 'عادی', badge: 'soft-orange' },
  low: { label: 'پایین', badge: 'soft-slate' },
};

export const PRIORITY_OPTIONS = [
  { value: 'today', label: 'امروز' },
  { value: 'high', label: 'بالا' },
  { value: 'normal', label: 'عادی' },
  { value: 'low', label: 'پایین' },
];

/** dueLabel().tone → badge soft-* (overdue / today / soon / later). */
export const DUE_TONE_BADGE = {
  overdue: 'soft-red',
  today: 'soft-orange',
  soon: 'soft-blue',
  normal: 'soft-slate',
};

/** Rotating colors for tag chips (FrontmatterEditor + TaskCard). */
export const TAG_BADGE_COLORS = ['soft-purple', 'soft-blue', 'soft-green', 'soft-orange'];

export const RECURRENCE_OPTIONS = [
  { value: '', label: 'بدون تکرار' },
  { value: 'weekly', label: 'هفتگی' },
  { value: 'monthly', label: 'ماهانه' },
];

export const STOP_NOTE_MIN = 10;

export const VIEWS = {
  today: 'امروز',
  projects: 'تسک‌ها',
  board: 'برد',
  insights: 'بینش',
};

// Pomodoro durations (minutes). longBreak triggers every `cycle` work sessions.
export const POMODORO = {
  work: 25,
  shortBreak: 5,
  longBreak: 15,
  cycle: 4,
};

export const POMODORO_MODE = {
  work: { label: 'تمرکز', icon: 'crosshair', accent: 'var(--accent-blue)' },
  shortBreak: { label: 'استراحت کوتاه', icon: 'coffee', accent: 'var(--accent-green)' },
  longBreak: { label: 'استراحت بلند', icon: 'coffee', accent: 'var(--accent-purple)' },
};
