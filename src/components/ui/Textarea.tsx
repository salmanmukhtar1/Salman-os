import type { ComponentProps } from 'react'
import { cx } from './cx'
import styles from './Field.module.css'

export function Textarea({ className, ...rest }: ComponentProps<'textarea'>) {
  return <textarea {...rest} className={cx(styles.control, styles.textarea, className)} />
}
