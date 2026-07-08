import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { WorkEntryFields, isWorkEntryValid } from './WorkEntryFields.jsx';

const EMPTY = { title: '', description: '', link: '', status: undefined };

export function EndFocusModal({ open, taskTitle, onConfirm, onSkipLog, onClose }) {
  const [values, setValues] = useState(EMPTY);

  useEffect(() => {
    if (open) setValues(EMPTY);
  }, [open]);

  const valid = isWorkEntryValid(values, { requireDescription: true });

  const handleChange = (patch) => setValues((v) => ({ ...v, ...patch }));

  const handleConfirm = () => {
    if (!valid) return;
    const title = values.title.trim();
    const description = values.description.trim();
    onConfirm({
      stop_note: description,
      work: { title, description, link: values.link.trim() || undefined },
      status: values.status,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="پایان تمرکز"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            انصراف
          </Button>
          <Button variant="secondary" onClick={onSkipLog}>
            بستن بدون ثبت
          </Button>
          <Button disabled={!valid} onClick={handleConfirm}>
            ثبت و پایان تمرکز
          </Button>
        </>
      }
    >
      <p className="mb-4 text-body-sm text-[var(--text-muted)]">
        در حال پایان تمرکز روی{' '}
        <span className="font-medium text-[var(--text-dark)]">{taskTitle}</span> هستید.
        کار انجام‌شده را ثبت کنید، یا اگر چیزی برای ثبت نیست بدون لاگ ببندید.
      </p>
      <WorkEntryFields values={values} onChange={handleChange} requireDescription showStatus />
    </Modal>
  );
}
