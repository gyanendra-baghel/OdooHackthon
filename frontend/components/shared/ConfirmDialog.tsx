'use client';

import * as AlertDialog from '@radix-ui/react-alert-dialog';

interface Props {
  title: string;
  description?: React.ReactNode;
  isOpen: boolean;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'destructive' | 'default';
}

export default function ConfirmDialog({
  title,
  description,
  isOpen,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
  variant = 'default',
}: Props) {
  return (
    <AlertDialog.Root open={isOpen} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="dialog-overlay" />
        <AlertDialog.Content className="dialog-content">
          <AlertDialog.Title className="confirm-dialog__title">{title}</AlertDialog.Title>
          {description && (
            <AlertDialog.Description asChild>
              <div className="confirm-dialog__desc">{description}</div>
            </AlertDialog.Description>
          )}
          <div className="form-modal__footer">
            <AlertDialog.Cancel asChild>
              <button className="btn-secondary" onClick={onCancel}>
                Cancel
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                className={variant === 'destructive' ? 'btn-danger' : 'btn-primary'}
                onClick={onConfirm}
              >
                {confirmLabel}
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
