// Persian labels + neumorphic badge class maps.

export const STATUS = {
  active: { label: 'فعال', badge: 'soft-green' },
  paused: { label: 'متوقف', badge: 'soft-orange' },
  done: { label: 'انجام‌شده', badge: 'soft-blue' },
  backlog: { label: 'بک‌لاگ', badge: 'soft-purple' },
};

export const STATUS_OPTIONS = [
  { value: 'active', label: 'فعال' },
  { value: 'paused', label: 'متوقف' },
  { value: 'done', label: 'انجام‌شده' },
  { value: 'backlog', label: 'بک‌لاگ' },
];

export const PRIORITY = {
  today: { label: 'امروز', badge: 'soft-red' },
  high: { label: 'بالا', badge: 'soft-orange' },
  normal: { label: 'عادی', badge: 'soft-blue' },
  low: { label: 'پایین', badge: 'soft-purple' },
};

export const PRIORITY_OPTIONS = [
  { value: 'today', label: 'امروز' },
  { value: 'high', label: 'بالا' },
  { value: 'normal', label: 'عادی' },
  { value: 'low', label: 'پایین' },
];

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
