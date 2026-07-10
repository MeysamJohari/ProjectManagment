import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useTree } from '../../hooks/useTree.js';
import { useAppStore } from '../../store/useAppStore.js';
import { collectTasks, searchTasks } from '../../lib/treeWalk.js';
import { VIEWS } from '../../lib/constants.js';
import { slugify } from '../../lib/format.js';
import { api } from '../../api/client.js';
import { Icon } from '../ui/Icon.jsx';

const INBOX = '_inbox';

const QUICK_ACTIONS = [
  { id: 'view-today', icon: 'calendarCheck', label: VIEWS.today, run: (s) => s.setView('today') },
  { id: 'view-board', icon: 'columns', label: VIEWS.board, run: (s) => s.setView('board') },
  { id: 'view-insights', icon: 'chartLine', label: VIEWS.insights, run: (s) => s.setView('insights') },
  { id: 'view-projects', icon: 'listCheck', label: VIEWS.projects, run: (s) => s.setView('projects') },
];

/**
 * Command palette — Ctrl+K / Cmd+K.
 * Search tasks, jump to views, quick-create task in inbox.
 */
export function CommandPalette() {
  const open = useAppStore((s) => s.paletteOpen);
  const closePalette = useAppStore((s) => s.closePalette);
  const select = useAppStore((s) => s.select);
  const setView = useAppStore((s) => s.setView);
  const bumpTree = useAppStore((s) => s.bumpTree);
  const pushToast = useAppStore((s) => s.pushToast);
  const { tree } = useTree();

  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef(null);

  const allTasks = useMemo(() => (tree ? collectTasks(tree) : []), [tree]);
  const taskResults = useMemo(() => searchTasks(allTasks, query), [allTasks, query]);

  const actionResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ACTIONS;
    return QUICK_ACTIONS.filter((a) => a.label.toLowerCase().includes(q));
  }, [query]);

  const isCapture = query.startsWith('>') || query.startsWith('+');
  const captureTitle = isCapture ? query.replace(/^[>+]\s*/, '').trim() : '';

  const rows = useMemo(() => {
    const list = [];
    if (isCapture && captureTitle.length >= 2) {
      list.push({ type: 'capture', title: captureTitle, subtitle: 'ساخت تسک در صندوق ورودی' });
    }
    for (const a of actionResults) {
      list.push({ type: 'action', ...a });
    }
    for (const t of taskResults) {
      list.push({ type: 'task', ...t });
    }
    return list;
  }, [actionResults, taskResults, isCapture, captureTitle]);

  const runRow = useCallback(
    async (row) => {
      closePalette();
      if (row.type === 'action') {
        row.run({ setView, select, closePalette });
        return;
      }
      if (row.type === 'capture') {
        try {
          const path = `${INBOX}/task-${slugify(row.title)}.md`;
          await api.createItem({
            path,
            frontmatter: { title: row.title, type: 'task', status: 'backlog', priority: 'normal' },
            body: '',
          });
          bumpTree();
          select(path);
          pushToast('success', 'تسک ساخته شد.');
        } catch (err) {
          pushToast('error', err.message || 'ساخت تسک ناموفق بود.');
        }
        return;
      }
      if (row.type === 'task') {
        select(row.path);
      }
    },
    [closePalette, setView, select, bumpTree, pushToast]
  );

  useEffect(() => {
    if (open) {
      setQuery('');
      setHighlight(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setHighlight(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlight((h) => Math.min(h + 1, rows.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlight((h) => Math.max(h - 1, 0));
      } else if (e.key === 'Enter' && rows[highlight]) {
        e.preventDefault();
        runRow(rows[highlight]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, rows, highlight, closePalette, runRow]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="جستجو و دستورات">
      <div className="neu-overlay absolute inset-0" onClick={closePalette} />
      <div className="neu-convex modal-shell relative w-full max-w-xl overflow-hidden">
        <div className="border-b border-transparent p-3">
          <div className="neu-concave flex items-center gap-2 px-3 py-1">
            <Icon name="search" size={16} className="shrink-0 text-[var(--text-muted)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو… یا + عنوان تسک برای ساخت سریع"
              className="min-w-0 flex-1 border-0 bg-transparent py-2 text-body-sm text-[var(--text-dark)] outline-none"
            />
            <kbd className="num hidden shrink-0 rounded-lg px-2 py-0.5 text-caption text-[var(--text-faint)] sm:inline neu-flat">
              Esc
            </kbd>
          </div>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {rows.length === 0 ? (
            <li className="px-4 py-8 text-center text-body-sm text-[var(--text-faint)]">نتیجه‌ای نیست</li>
          ) : (
            rows.map((row, idx) => (
              <li key={row.type === 'task' ? row.path : row.id || row.title}>
                <button
                  type="button"
                  onClick={() => runRow(row)}
                  onMouseEnter={() => setHighlight(idx)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right transition-shadow ${
                    idx === highlight ? 'neu-concave' : 'hover:neu-flat'
                  }`}
                >
                  {row.type === 'task' && (
                    <>
                      <Icon name="fileText" size={16} className="shrink-0 text-[var(--accent-blue)]" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-body-sm text-[var(--accent-navy)]">{row.title}</p>
                        <p className="truncate text-caption text-[var(--text-faint)] num">{row.path}</p>
                      </div>
                      {row.is_current && <Icon name="crosshair" size={14} className="text-[var(--accent-blue)]" />}
                    </>
                  )}
                  {row.type === 'action' && (
                    <>
                      <Icon name={row.icon} size={16} className="shrink-0 text-[var(--accent-purple)]" />
                      <span className="text-body-sm text-[var(--accent-navy)]">{row.label}</span>
                    </>
                  )}
                  {row.type === 'capture' && (
                    <>
                      <Icon name="plus" size={16} className="shrink-0 text-[var(--accent-green)]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-body-sm text-[var(--accent-navy)]">ساخت: {row.title}</p>
                        <p className="text-caption text-[var(--text-faint)]">{row.subtitle}</p>
                      </div>
                    </>
                  )}
                </button>
              </li>
            ))
          )}
        </ul>
        <div className="flex items-center justify-between gap-2 border-t border-transparent px-4 py-2 text-caption text-[var(--text-faint)]">
          <span>↑↓ حرکت · Enter انتخاب</span>
          <span className="num">Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
