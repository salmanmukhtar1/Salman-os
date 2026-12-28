import { useEffect, useId, useRef } from 'react'
import { Button } from './Button'
import styles from './ConfirmDialog.module.css'

interface ConfirmDialogProps {
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => void
  /** Called after any dismissal, confirmed or not. Unmount the dialog here. */
  onClose: () => void
}

/** Mount to open. Cancel comes first, so it holds focus when the dialog opens. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      role="alertdialog"
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onClose={onClose}
    >
      <h3 id={`${id}-title`}>{title}</h3>
      <p id={`${id}-description`} className={styles.description}>
        {description}
      </p>
      <div className={styles.actions}>
        <Button onClick={() => dialog.current!.close()}>Cancel</Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm()
            dialog.current!.close()
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
