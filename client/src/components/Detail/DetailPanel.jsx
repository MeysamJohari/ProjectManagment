import { useEffect, useState, useCallback } from 'react';
import { useItem } from '../../hooks/useItem.js';
import { useAppStore } from '../../store/useAppStore.js';
import { extractLogRawText } from '../../lib/format.js';
import {
  buildBodySections,
  parseChecklistFromBody,
  stripStructuredSections,
} from '../../lib/checklist.js';
import { api } from '../../api/client.js';
import { Button } from '../ui/Button.jsx';
import { Card, CardBody } from '../ui/Card.jsx';
import { Skeleton, EmptyState, Spinner } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Icon } from '../ui/Icon.jsx';
import { FrontmatterEditor } from './FrontmatterEditor.jsx';
import { ChecklistEditor } from './ChecklistEditor.jsx';
import { CurrentFocusToggle } from './CurrentFocusToggle.jsx';
import { LogTimeline, readHistoryOpen, writeHistoryOpen } from './LogTimeline.jsx';

export function DetailPanel({ path }) {
  const { item, loading, error, reload, save, remove } = useItem(path);
  const pushToast = useAppStore((s) => s.pushToast);
  const currents = useAppStore((s) => s.currents);

  const [fmDraft, setFmDraft] = useState(null);
  const [fmDirty, setFmDirty] = useState(false);
  const [logDraft, setLogDraft] = useState(null);
  const [checklistItems, setChecklistItems] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(readHistoryOpen);

  const toggleHistory = useCallback(() => {
    setHistoryOpen((prev) => {
      const next = !prev;
      writeHistoryOpen(next);
      return next;
    });
  }, []);

  useEffect(() => {
    setFmDraft(null);
    setFmDirty(false);
    setLogDraft(null);
    setChecklistItems(null);
  }, [path]);

  const composeBody = useCallback(
    (overrides = {}) => {
      if (!item) return '';
      const pre = stripStructuredSections(item.body);
      const logRaw =
        overrides.logRaw !== undefined
          ? overrides.logRaw
          : logDraft !== null
            ? logDraft
            : extractLogRawText(item.body);
      const checklist =
        overrides.checklist !== undefined
          ? overrides.checklist
          : checklistItems ?? parseChecklistFromBody(item.body);
      return buildBodySections({ preContent: pre, checklistItems: checklist, logRawText: logRaw });
    },
    [item, logDraft, checklistItems]
  );

  if (!path) {
    return (
      <Card>
        <EmptyState
          icon="fileText"
          title="تسکی انتخاب نشده"
          description="از درخت پروژه یک تسک باز کنید یا تسک جدید بسازید."
        />
      </Card>
    );
  }

  if (loading || !item) {
    if (error) {
      return (
        <Card>
          <EmptyState
            icon="fileText"
            title="بارگذاری تسک ناموفق بود"
            description={error.message}
            action={<Button variant="secondary" onClick={reload}>تلاش دوباره</Button>}
          />
        </Card>
      );
    }
    return (
      <Card>
        <CardBody className="p-0">
          <div className="flex flex-col lg:flex-row">
            <div className="min-w-0 flex-1 p-5">
              <Skeleton className="h-8 w-1/2" />
              <div className="mt-4 space-y-3">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-40 w-full" />
              </div>
            </div>
            <div className="w-full shrink-0 p-4 lg:w-[360px]">
              <Skeleton className="h-6 w-24" />
              <div className="mt-4 space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <EmptyState
          icon="fileText"
          title="بارگذاری تسک ناموفق بود"
          description={error.message}
          action={<Button variant="secondary" onClick={reload}>تلاش دوباره</Button>}
        />
      </Card>
    );
  }

  const isCurrent = currents.some((c) => c.path === path);

  const handleFmChange = (next, dirty) => {
    setFmDraft(next);
    setFmDirty(dirty);
  };

  const handleLogChange = async (val) => {
    setLogDraft(val);
    setSaving(true);
    try {
      await save({ frontmatter: {}, body: composeBody({ logRaw: val }) });
      setLogDraft(null);
      pushToast('success', 'تاریخچه ذخیره شد.');
    } catch (err) {
      pushToast('error', err.message || 'ذخیره تاریخچه ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleChecklistAutoSave = async (items) => {
    setChecklistItems(items);
    setSaving(true);
    try {
      await save({ frontmatter: {}, body: composeBody({ checklist: items }) });
      pushToast('success', 'چک‌لیست ذخیره شد.');
    } catch (err) {
      pushToast('error', err.message || 'ذخیره چک‌لیست ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddWorkEntry = async (entry) => {
    setSaving(true);
    try {
      await api.appendLogEntry({ path, ...entry });
      setLogDraft(null);
      await reload();
      pushToast('success', 'کار در تاریخچه ثبت شد.');
    } catch (err) {
      pushToast('error', err.message || 'ثبت کار ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const resolvedLog = logDraft !== null ? logDraft : extractLogRawText(item.body);
  const resolvedChecklist = checklistItems ?? parseChecklistFromBody(item.body);

  const handleSave = async () => {
    setSaving(true);
    try {
      const fmToSave = fmDraft && fmDirty ? fmDraft : null;
      await save({ frontmatter: fmToSave || {}, body: composeBody() });
      setLogDraft(null);
      setFmDirty(false);
      pushToast('success', 'ذخیره شد.');
    } catch (err) {
      pushToast('error', err.message || 'ذخیره ناموفق بود.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setConfirmDelete(false);
    try {
      await remove();
      useAppStore.getState().bumpTree();
      pushToast('success', 'تسک حذف شد.');
      useAppStore.getState().select(null);
      useAppStore.getState().setView('projects');
    } catch (err) {
      pushToast('error', err.message || 'حذف ناموفق بود.');
    }
  };

  const dirty = fmDirty;

  return (
    <Card>
      <CardBody className="p-0">
        <div className="flex flex-col lg:flex-row lg:items-start">
          <div className="min-w-0 flex-1 p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-title-lg text-[var(--accent-navy)]">
                  {fmDraft?.title || item.frontmatter?.title || item.path}
                </h2>
              </div>
              <CurrentFocusToggle
                path={path}
                isCurrent={isCurrent}
                onChanged={async () => {
                  setLogDraft(null);
                  await reload();
                }}
              />
            </div>

            <div className="neu-concave mb-5 p-4">
              <FrontmatterEditor frontmatter={item.frontmatter || {}} onChange={handleFmChange} />
            </div>

            <div className="neu-concave mb-5 p-4">
              <ChecklistEditor
                body={item.body}
                items={resolvedChecklist}
                onAutoSave={handleChecklistAutoSave}
              />
            </div>

            <div className="flex items-center justify-between pt-4">
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                <Icon name="trash" size={16} />
                حذف تسک
              </Button>
              <Button onClick={handleSave} disabled={saving || !dirty}>
                {saving ? <Spinner size={16} /> : <Icon name="save" size={16} />}
                ذخیره
              </Button>
            </div>
          </div>

          <aside
            className={`neu-concave m-4 flex w-full shrink-0 flex-col overflow-hidden transition-[width] duration-200 ease-out lg:sticky lg:top-5 lg:m-4 lg:max-h-[calc(100vh-9rem)] lg:self-start ${
              historyOpen ? 'lg:w-[360px]' : 'lg:w-[52px]'
            }`}
            aria-label="تاریخچه تسک"
            aria-expanded={historyOpen}
          >
            <div
              className={`flex min-h-0 flex-1 flex-col lg:max-h-[inherit] ${
                historyOpen ? 'p-4' : 'p-2 lg:px-1.5 lg:py-3'
              }`}
            >
              <LogTimeline
                variant="side"
                open={historyOpen}
                onToggle={toggleHistory}
                body={item.body}
                logRawText={resolvedLog}
                onLogChange={handleLogChange}
                onAddWork={handleAddWorkEntry}
              />
            </div>
          </aside>
        </div>
      </CardBody>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="حذف تسک"
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>انصراف</Button>
            <Button variant="danger" onClick={handleDelete}>حذف</Button>
          </>
        }
      >
        <p className="text-body-sm text-[var(--text-muted)]">
          این تسک برای همیشه حذف می‌شود و قابل بازیابی نیست. ادامه می‌دهید؟
        </p>
      </Modal>
    </Card>
  );
}
