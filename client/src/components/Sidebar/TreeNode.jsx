import { useState, useRef } from 'react';
import { StatusBadge } from '../ui/Badge.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Button } from '../ui/Button.jsx';
import { useAppStore } from '../../store/useAppStore.js';

const DRAG_MIME = 'application/x-pm-item';

function packDragPayload(kind, path, parentPath) {
  return JSON.stringify({ kind, path, parentPath: parentPath ?? '' });
}

function parseDragPayload(e) {
  const raw = e.dataTransfer.getData(DRAG_MIME) || e.dataTransfer.getData('text/plain');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.kind && parsed?.path) return parsed;
  } catch {
    /* plain path fallback */
  }
  if (raw && !raw.startsWith('{')) return { kind: 'task', path: raw, parentPath: '' };
  return null;
}

function nodeLabel(node) {
  if (!node) return '';
  if (node.type === 'inbox') return 'صندوق ورودی';
  return node.meta?.title || node.name;
}

/** Root / mid / deep project folders — distinct accent so hierarchy is glanceable. */
function folderIconClass(depth) {
  if (depth <= 0) return 'tree-folder-icon tree-folder-icon--root';
  if (depth === 1) return 'tree-folder-icon tree-folder-icon--parent';
  return 'tree-folder-icon tree-folder-icon--child';
}

export function TreeNode({
  node,
  depth = 0,
  parentPath = '',
  siblingFolders = [],
  selectedPath,
  onSelect,
  onCreateTask,
  onCreateProject,
  onDelete,
  onRename,
  onMove,
  onReorderFolder,
  showAdd = true,
}) {
  const isFolder = node.type !== 'task';
  const isInbox = node.type === 'inbox';
  const isProject = node.type === 'project';
  const expandedTreePaths = useAppStore((s) => s.expandedTreePaths);
  const toggleTreeExpanded = useAppStore((s) => s.toggleTreeExpanded);
  const expandTreePaths = useAppStore((s) => s.expandTreePaths);
  const [adding, setAdding] = useState(false);
  const [addMode, setAddMode] = useState('task');
  const [addValue, setAddValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const editRef = useRef(null);

  const selected = node.path === selectedPath;
  const containsSelected =
    selectedPath && (selectedPath === node.path || selectedPath.startsWith(`${node.path}/`));
  const isExpanded = expandedTreePaths.includes(node.path);
  const effectivelyOpen = isExpanded || containsSelected;
  const label = nodeLabel(node);
  const padInline = { paddingInlineStart: `${depth * 24 + 12}px` };
  const draggable = !isInbox;

  const handleRowClick = () => {
    if (isFolder) {
      toggleTreeExpanded(node.path);
    } else {
      onSelect?.(node.path);
    }
  };

  const submitAdd = async (e) => {
    e.preventDefault();
    const title = addValue.trim();
    if (!title || submitting) return;

    setSubmitting(true);
    try {
      if (addMode === 'project' && !isInbox) {
        const created = await onCreateProject?.({ parentPath: node.path, title });
        if (created?.path) expandTreePaths([node.path, created.path]);
        else expandTreePaths([node.path]);
      } else {
        await onCreateTask?.({ parentPath: node.path, title });
        expandTreePaths([node.path]);
      }
      setAddValue('');
      setAdding(false);
    } finally {
      setSubmitting(false);
    }
  };

  const openAddForm = (mode) => {
    setAddMode(mode);
    setAdding(true);
    expandTreePaths([node.path]);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete?.(node);
  };

  const startRename = (e) => {
    e.stopPropagation();
    setEditValue(node.meta?.title || node.name);
    setEditing(true);
    setTimeout(() => editRef.current?.focus(), 0);
  };

  const submitRename = () => {
    const title = editValue.trim();
    if (title && title !== (node.meta?.title || node.name)) {
      onRename?.({ node, title });
    }
    setEditing(false);
  };

  const cancelRename = () => setEditing(false);

  const handleDragStart = (e) => {
    if (!draggable) return;
    const kind = isProject ? 'folder' : 'task';
    e.dataTransfer.setData(DRAG_MIME, packDragPayload(kind, node.path, parentPath));
    e.dataTransfer.setData('text/plain', node.path);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    if (!isFolder) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (!isFolder) return;

    const payload = parseDragPayload(e);
    if (!payload) return;

    if (payload.kind === 'folder') {
      if (isInbox || !isProject) return;
      if (payload.path === node.path) return;
      if (payload.parentPath !== parentPath) return;

      const ordered = [...siblingFolders];
      const fromIdx = ordered.indexOf(payload.path);
      const toIdx = ordered.indexOf(node.path);
      if (fromIdx === -1 || toIdx === -1) return;

      ordered.splice(fromIdx, 1);
      ordered.splice(toIdx, 0, payload.path);
      onReorderFolder?.({ parentPath, orderedPaths: ordered });
      return;
    }

    if (payload.kind === 'task' && payload.path !== node.path) {
      onMove?.({ from: payload.path, to: node.path });
    }
  };

  const childFolders =
    node.children?.filter((c) => c.type === 'project').map((c) => c.path) ?? [];

  return (
    <div>
      <div
        role="treeitem"
        className={`tree-row group ${selected ? 'is-selected' : ''} ${dragOver ? 'is-drag-over' : ''}`}
        style={padInline}
        draggable={draggable}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isFolder ? (
          <button
            type="button"
            onClick={handleRowClick}
            className="neu-btn tree-icon-btn shrink-0"
            aria-label={effectivelyOpen ? 'جمع کردن' : 'باز کردن'}
          >
            <Icon
              name="chevronLeft"
              size={16}
              className={`shrink-0 transition-transform ${effectivelyOpen ? '-rotate-90' : ''}`}
            />
          </button>
        ) : (
          <span className="w-7 shrink-0" />
        )}

        <button
          type="button"
          onClick={handleRowClick}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-right"
          title={editing ? undefined : label}
        >
          {node.type === 'inbox' ? (
            <Icon name="inbox" size={18} className="shrink-0 text-[var(--accent-blue)]" />
          ) : node.type === 'project' ? (
            <Icon name="folder" size={18} className={`shrink-0 ${folderIconClass(depth)}`} />
          ) : (
            <Icon name="fileText" size={18} className="shrink-0 text-[var(--text-faint)]" />
          )}
          {editing ? (
            <div className="neu-concave min-w-0 flex-1">
              <input
                ref={editRef}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitRename();
                  if (e.key === 'Escape') cancelRename();
                }}
                onBlur={submitRename}
                onClick={(e) => e.stopPropagation()}
                className="!py-1 !text-body-sm"
              />
            </div>
          ) : (
            <span className="truncate">{label}</span>
          )}

          {node.meta?.is_current && (
            <Icon name="star" size={14} className="shrink-0 text-[var(--accent-blue)]" />
          )}
        </button>

        {node.type === 'task' && node.meta?.status && (
          <StatusBadge status={node.meta.status} className="tree-status-badge" />
        )}

        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          {isFolder && showAdd && (
            <>
              {!isInbox && (
                <button
                  type="button"
                  onClick={() => openAddForm('project')}
                  className="neu-btn tree-icon-btn"
                  aria-label="افزودن زیرپروژه"
                  title="زیرپروژه جدید"
                >
                  <Icon name="folderPlus" size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => openAddForm('task')}
                className="neu-btn tree-icon-btn"
                aria-label="افزودن تسک جدید"
                title="تسک جدید"
              >
                <Icon name="plus" size={16} />
              </button>
            </>
          )}

          {!isInbox && !editing && (
            <button
              type="button"
              onClick={startRename}
              className="neu-btn tree-icon-btn"
              aria-label="تغییر نام"
              title="تغییر نام"
            >
              <Icon name="pencil" size={16} />
            </button>
          )}

          {!isInbox && (
            <button
              type="button"
              onClick={handleDeleteClick}
              className="neu-btn tree-icon-btn text-[var(--accent-red)]"
              aria-label={node.type === 'task' ? 'حذف تسک' : 'حذف پروژه'}
              title={node.type === 'task' ? 'حذف تسک' : 'حذف پروژه'}
            >
              <Icon name="trash" size={16} />
            </button>
          )}
        </div>
      </div>

      {adding && isFolder && (
        <form
          onSubmit={submitAdd}
          className="neu-concave mt-1 space-y-1.5 p-2"
          style={{ marginInlineStart: `${(depth + 1) * 24 + 12}px` }}
        >
          <p className="text-caption text-[var(--text-faint)]">
            {addMode === 'project' ? 'زیرپروژه جدید' : 'تسک جدید'}
          </p>
          <div className="flex items-center gap-1.5">
            <Icon name={addMode === 'project' ? 'folderPlus' : 'fileText'} size={16} />
            <div className="neu-concave min-w-0 flex-1">
              <input
                autoFocus
                value={addValue}
                onChange={(e) => setAddValue(e.target.value)}
                onBlur={() => !addValue && setAdding(false)}
                placeholder={addMode === 'project' ? 'نام زیرپروژه…' : 'عنوان تسک…'}
                className="!py-1 !text-body-sm"
              />
            </div>
            <Button type="submit" size="sm" disabled={!addValue.trim() || submitting}>
              {submitting ? '…' : 'افزودن'}
            </Button>
          </div>
        </form>
      )}

      {isFolder && effectivelyOpen && node.children?.length > 0 && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              parentPath={node.path}
              siblingFolders={childFolders}
              selectedPath={selectedPath}
              onSelect={onSelect}
              onCreateTask={onCreateTask}
              onCreateProject={onCreateProject}
              onDelete={onDelete}
              onRename={onRename}
              onMove={onMove}
              onReorderFolder={onReorderFolder}
              showAdd={showAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
}
