import type { ComponentProps } from 'react'
import { cx } from './cx'
import styles from './Field.module.css'

export interface LabelProps extends ComponentProps<'label'> {
  required?: boolean
}

export function Label({ required = false, className, children, ...rest }: LabelProps) {
  return (
    <label {...rest} className={cx(styles.label, className)}>
      {children}
      {required && <span className={styles.required}> (required)</span>}
    </label>
  )
}
