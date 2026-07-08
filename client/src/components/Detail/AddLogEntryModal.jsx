import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { WorkEntryFields, isWorkEntryValid } from './WorkEntryFields.jsx';

const EMPTY = { title: '', description: '', link: '', status: undefined };

export function AddLogEntryModal({ open, onConfirm, onClose }) {
  const [values, setValues] = useState(EMPTY);

  useEffect(() => {
    if (open) setValues(EMPTY);
  }, [open]);

  const valid = isWorkEntryValid(values);

  const handleChange = (patch) => setValues((v) => ({ ...v, ...patch }));

  const handleConfirm = () => {
    if (!valid) return;
    onConfirm({
      title: values.title.trim(),
      description: values.description.trim(),
      link: values.link.trim() || undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ثبت کار انجام‌شده"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            انصراف
          </Button>
          <Button disabled={!valid} onClick={handleConfirm}>
            ثبت در تاریخچه
          </Button>
        </>
      }
    >
      <p className="mb-4 text-body-sm text-[var(--text-muted)]">
        کار انجام‌شده را با عنوان و توضیح ثبت کن — در نقشه‌ی تاریخچه به‌صورت یک مرحله‌ی جدید اضافه می‌شود.
      </p>
      <WorkEntryFields values={values} onChange={handleChange} />
    </Modal>
  );
}
