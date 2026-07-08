/** Font Awesome 6 icon helper — replaces lucide-react. */

const FONT_SCALE = 1.2;

const ICON_MAP = {
  calendarCheck: 'calendar-check',
  folderTree: 'folder-tree',
  folder: 'folder',
  folderPlus: 'folder-plus',
  fileText: 'file-alt',
  inbox: 'inbox',
  plus: 'plus',
  times: 'times',
  menu: 'bars',
  moon: 'moon',
  sun: 'sun',
  circleCheck: 'check-circle',
  circleX: 'times-circle',
  crosshair: 'bullseye',
  save: 'save',
  trash: 'trash',
  pencil: 'pencil-alt',
  chevronLeft: 'chevron-left',
  chevronRight: 'chevron-right',
  chevronDown: 'chevron-down',
  chevronUp: 'chevron-up',
  star: 'star',
  history: 'history',
  arrowLeft: 'arrow-left',
  play: 'play',
  square: 'stop',
  penLine: 'pen',
  checkCircle: 'check-circle',
  alertTriangle: 'exclamation-triangle',
  xCircle: 'times-circle',
  info: 'info-circle',
  question: 'question',
  circle: 'circle',
  cube: 'cube',
  clock: 'clock',
  calendar: 'calendar-day',
  calendarAlt: 'calendar-alt',
  hourglass: 'hourglass-half',
  chartBar: 'chart-bar',
  chartLine: 'chart-line',
  chartPie: 'chart-pie',
  tag: 'tag',
  tags: 'tags',
  listCheck: 'tasks',
  columns: 'columns',
  search: 'search',
  fire: 'fire',
  bolt: 'bolt',
  bell: 'bell',
  pause: 'pause',
  redo: 'redo',
  coffee: 'mug-hot',
  gauge: 'tachometer-alt',
  link: 'link',
  filter: 'filter',
  arrowUp: 'arrow-up',
  arrowDown: 'arrow-down',
  arrowRight: 'arrow-right',
  repeat: 'sync-alt',
  download: 'download',
  keyboard: 'keyboard',
  flagCheckered: 'flag-checkered',
};

function resolveIcon(name) {
  if (!name) return 'circle';
  if (name.startsWith('fa-')) return name.replace(/^fa-/, '');
  return ICON_MAP[name] || name;
}

/**
 * @param {{ name: string, className?: string, size?: number, style?: object, solid?: boolean }} props
 */
export function Icon({ name, className = '', size, style, solid = true, ...props }) {
  const icon = resolveIcon(name);
  const prefix = solid ? 'fas' : 'far';
  const sizeStyle = size
    ? {
        fontSize:
          typeof size === 'number'
            ? `${size * FONT_SCALE}px`
            : `calc(${size} * ${FONT_SCALE})`,
      }
    : undefined;

  return (
    <i
      className={`${prefix} fa-${icon} inline-block ${className}`.trim()}
      style={{ ...sizeStyle, ...style }}
      aria-hidden="true"
      {...props}
    />
  );
}
