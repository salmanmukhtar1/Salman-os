import type { ReactNode } from 'react'
import { useId } from 'react'
import { CircleX } from 'lucide-react'
import { Label } from './Label'
import styles from './Field.module.css'

export interface FieldControlProps {
  id: string
  required: boolean
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
}

export interface FieldProps {
  label: string
  hint?: string
  error?: string
  required?: boolean
  /** Receives the props that connect the control to its label and messages. */
  children: (control: FieldControlProps) => ReactNode
}

export function Field({ label, hint, error, required = false, children }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ')

  return (
    <div className={styles.field}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {children({
        id,
        required,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          <CircleX size={16} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}
