import { useState, useMemo } from 'react';
import { useTree } from '../../hooks/useTree.js';
import { TreeNode } from './TreeNode.jsx';
import { api } from '../../api/client.js';
import { slugify } from '../../lib/format.js';
import { collectAllTags, filterTreeByTag } from '../../lib/treeWalk.js';
import { useAppStore } from '../../store/useAppStore.js';
import { Button } from '../ui/Button.jsx';
import { Skeleton } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Icon } from '../ui/Icon.jsx';

const INBOX_PATH = '_inbox';

function nodeLabel(node) {
  if (!node) return '';
  if (node.type === 'inbox') return 'صندوق ورودی';
  return node.meta?.title || node.name;
}

export function ProjectTree({ selectedPath, onSelect }) {
  const { tree, loading, error } = useTree();
  const pushToast = useAppStore((s) => s.pushToast);
  const bumpTree = useAppStore((s) => s.bumpTree);
  const setView = useAppStore((s) => s.setView);
  const select = useAppStore((s) => s.select);
  const [addingProject, setAddingProject] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [creatingProject, setCreatingProject] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [creatingTask, setCreatingTask] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [tagFilter, setTagFilter] = useState(null);

  const allTags = useMemo(() => (tree ? collectAllTags(tree) : []), [tree]);
  const displayTree = useMemo(
    () => (tree && tagFilter ? filterTreeByTag(tree, tagFilter) : tree),
    [tree, tagFilter]
  );

  const handleCreateTask = async ({ parentPath, title }) => {
    const folder = parentPath || INBOX_PATH;
    const slug = slugify(title);
    const path = `${folder.replace(/\/$/, '')}/task-${slug}.md`;
    try {
      await api.createItem({
        path,
        frontmatter: { title, type: 'task', status: 'backlog', priority: 'normal' },
        body: '',
      });
      pushToast('success', 'تسک ساخته شد.');
      useAppStore.getState().expandTreePaths([folder]);
      bumpTree();
      setView('projects');
      onSelect?.(path);
    } catch (err) {
      pushToast('error', err.message || 'ساخت تسک ناموفق بود.');
    }
  };

  const handleCreateProject = async ({ parentPath = '', title }) => {
    try {
      const created = await api.createProject({ title, parentPath });
      pushToast('success', 'پروژه ساخته شد.');
      const paths = [];
      if (parentPath) paths.push(parentPath);
      if (created?.path) paths.push(created.path);
      useAppStore.getState().expandTreePaths(paths);
      bumpTree();
      return created;
    } catch (err) {
      pushToast('error', err.message || 'ساخت پروژه ناموفق بود.');
      throw err;
    }
  };

  const handleDeleteRequest = (node) => {
    setDeleteTarget(node);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'task') {
        await api.deleteItem(deleteTarget.path);
        pushToast('success', 'تسک حذف شد.');
      } else {
        await api.deleteProject(deleteTarget.path);
        pushToast('success', 'پروژه حذف شد.');
      }
      if (selectedPath === deleteTarget.path || selectedPath?.startsWith(`${deleteTarget.path}/`)) {
        select(null);
      }
      bumpTree();
      setDeleteTarget(null);
    } catch (err) {
      pushToast('error', err.message || 'حذف ناموفق بود.');
    } finally {
      setDeleting(false);
    }
  };

  const handleRename = async ({ node, title }) => {
    const isProject = node.type === 'project';
    try {
      await api.rename({ path: node.path, title, isProject });
      pushToast('success', 'نام تغییر کرد.');
      bumpTree();
    } catch (err) {
      pushToast('error', err.message || 'تغییر نام ناموفق بود.');
    }
  };

  const handleMove = async ({ from, to }) => {
    try {
      const result = await api.moveItem({ from, to });
      if (selectedPath === from) {
        select(result.newPath);
      }
      bumpTree();
      pushToast('success', 'آیتم منتقل شد.');
    } catch (err) {
      pushToast('error', err.message || 'انتقال ناموفق بود.');
    }
  };

  const handleReorderFolder = async ({ parentPath, orderedPaths }) => {
    try {
      await api.reorderFolders({ parentPath, orderedPaths });
      bumpTree();
      pushToast('success', 'ترتیب پروژه‌ها به‌روز شد.');
    } catch (err) {
      pushToast('error', err.message || 'تغییر ترتیب ناموفق بود.');
    }
  };

  const submitRootProject = async (e) => {
    e.preventDefault();
    const title = projectTitle.trim();
    if (!title) return;
    setCreatingProject(true);
    try {
      await handleCreateProject({ title });
      setProjectTitle('');
      setAddingProject(false);
    } catch {
      /* toast shown */
    } finally {
      setCreatingProject(false);
    }
  };

  const submitRootTask = async (e) => {
    e.preventDefault();
    const title = taskTitle.trim();
    if (!title) return;
    setCreatingTask(true);
    try {
      await handleCreateTask({ parentPath: '', title });
      setTaskTitle('');
      setAddingTask(false);
    } catch {
      /* toast shown */
    } finally {
      setCreatingTask(false);
    }
  };

  if (loading && !tree) {
    return (
      <div className="space-y-2 px-3 py-2">
        {[14, 22, 18, 26, 30].map((w, i) => (
          <Skeleton key={i} className="h-6" style={{ width: `${100 - w}%` }} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-3 py-4 text-center text-body-sm text-[var(--accent-red)]">
        بارگذاری درخت ناموفق بود.
      </div>
    );
  }

  const deleteTitle = deleteTarget?.type === 'task' ? 'حذف تسک' : 'حذف پروژه';

  return (
    <div className="px-1.5 py-0.5">
      <div className="mb-1.5 px-0.5">
        {addingProject ? (
          <form onSubmit={submitRootProject} className="neu-concave space-y-2 p-2">
            <div className="neu-concave">
              <input
                autoFocus
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="نام پروژه جدید…"
                className="!text-body-sm"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Button type="submit" size="sm" disabled={!projectTitle.trim() || creatingProject}>
                ساخت پروژه
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setAddingProject(false);
                  setProjectTitle('');
                }}
              >
                انصراف
              </Button>
            </div>
          </form>
        ) : addingTask ? (
          <form onSubmit={submitRootTask} className="neu-concave space-y-2 p-2">
            <div className="neu-concave">
              <input
                autoFocus
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="عنوان تسک جدید…"
                className="!text-body-sm"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Button type="submit" size="sm" disabled={!taskTitle.trim() || creatingTask}>
                ساخت تسک
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setAddingTask(false);
                  setTaskTitle('');
                }}
              >
                انصراف
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex items-center gap-1.5">
            <Button variant="dashed" size="sm" className="flex-1" onClick={() => setAddingProject(true)}>
              <Icon name="folderPlus" size={18} />
              پروژه
            </Button>
            <Button variant="dashed" size="sm" className="flex-1" onClick={() => setAddingTask(true)}>
              <Icon name="plus" size={18} />
              تسک
            </Button>
          </div>
        )}
      </div>

      {!tree || tree.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-3 py-6 text-center text-body-sm text-[var(--text-faint)]">
          <Icon name="folderTree" size={22} />
          هنوز پروژه‌ای وجود ندارد. با دکمهٔ بالا یکی بسازید.
        </div>
      ) : (
        <>
          {allTags.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1 px-1">
              <button
                type="button"
                onClick={() => setTagFilter(null)}
                className={`rounded-lg px-2 py-1 text-caption transition-shadow ${
                  !tagFilter ? 'neu-concave font-medium text-[var(--accent-navy)]' : 'neu-flat text-[var(--text-muted)]'
                }`}
              >
                همه
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                  className={`rounded-lg px-2 py-1 text-caption transition-shadow ${
                    tagFilter === tag
                      ? 'badge soft-purple font-medium'
                      : 'neu-flat text-[var(--text-muted)]'
                  }`}
                >
                  <Icon name="tag" size={10} className="me-1 inline" />
                  {tag}
                </button>
              ))}
            </div>
          )}
          <div role="tree" aria-label="درخت پروژه">
            {(displayTree || []).map((node) => (
              <TreeNode
                key={node.path}
                node={node}
                depth={0}
                parentPath=""
                siblingFolders={(displayTree || []).filter((n) => n.type === 'project').map((n) => n.path)}
                selectedPath={selectedPath}
                onSelect={onSelect}
                onCreateTask={handleCreateTask}
                onCreateProject={handleCreateProject}
                onDelete={handleDeleteRequest}
                onRename={handleRename}
                onMove={handleMove}
                onReorderFolder={handleReorderFolder}
              />
            ))}
          </div>
          {tagFilter && displayTree?.length === 0 && (
            <p className="px-3 py-4 text-center text-caption text-[var(--text-faint)]">
              تسکی با این برچسب نیست.
            </p>
          )}
        </>
      )}

      <Modal
        open={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        title={deleteTitle}
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              انصراف
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} disabled={deleting}>
              {deleting ? 'در حال حذف…' : 'حذف'}
            </Button>
          </>
        }
      >
        <p className="text-body-sm text-[var(--text-muted)]">
          {deleteTarget?.type === 'task' ? (
            <>
              تسک{' '}
              <span className="font-medium text-[var(--text-dark)]">{nodeLabel(deleteTarget)}</span>{' '}
              برای همیشه حذف می‌شود و قابل بازیابی نیست.
            </>
          ) : deleteTarget?.type === 'project' ? (
            <>
              پروژه{' '}
              <span className="font-medium text-[var(--text-dark)]">{nodeLabel(deleteTarget)}</span> و
              تمام تسک‌ها و زیرپروژه‌هایش برای همیشه حذف می‌شوند.
            </>
          ) : null}
        </p>
      </Modal>
    </div>
  );
}
