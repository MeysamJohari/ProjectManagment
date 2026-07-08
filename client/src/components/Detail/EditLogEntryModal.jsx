import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { Field, Input, Textarea } from '../ui/Input.jsx';
import { WorkEntryFields, isWorkEntryValid } from './WorkEntryFields.jsx';

export function EditLogEntryModal({ open, event, onConfirm, onClose }) {
  const [work, setWork] = useState({ title: '', description: '', link: '' });
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (!open || !event) return;
    if (event.kind === 'work') {
      setWork({
        title: event.title || '',
        description: event.description || '',
        link: event.link || '',
      });
    } else if (event.kind === 'note') {
      setNoteText(event.text || '');
    } else if (event.kind === 'focus' && event.action === 'stopped') {
      setNoteText(event.note || '');
    }
  }, [open, event]);

  if (!event) return null;

  const isWork = event.kind === 'work';
  const isNote = event.kind === 'note';
  const isFocusStop = event.kind === 'focus' && event.action === 'stopped';
  const editable = isWork || isNote || isFocusStop;

  const valid = isWork
    ? isWorkEntryValid(work)
    : noteText.trim().length >= 1;

  const handleConfirm = () => {
    if (!valid || !editable) return;
    if (isWork) {
      onConfirm({
        kind: 'work',
        title: work.title.trim(),
        description: work.description.trim(),
        link: work.link.trim() || undefined,
      });
      return;
    }
    onConfirm({
      kind: isFocusStop ? 'focus_stop' : 'note',
      text: noteText.trim(),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ویرایش تاریخچه"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            انصراف
          </Button>
          <Button disabled={!valid} onClick={handleConfirm}>
            ذخیره
          </Button>
        </>
      }
    >
      {isWork && (
        <WorkEntryFields
          values={work}
          onChange={(patch) => setWork((v) => ({ ...v, ...patch }))}
        />
      )}
      {(isNote || isFocusStop) && (
        <div className="space-y-4">
          {isFocusStop && (
            <Field label="عنوان">
              <Input value="توقف تمرکز" disabled />
            </Field>
          )}
          <Field label={isFocusStop ? 'توضیح' : 'عنوان / متن'}>
            <Textarea
              autoFocus
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="min-h-[100px]"
            />
          </Field>
        </div>
      )}
      {!editable && (
        <p className="text-body-sm text-[var(--text-muted)]">این رویداد قابل ویرایش نیست.</p>
      )}
    </Modal>
  );
}
