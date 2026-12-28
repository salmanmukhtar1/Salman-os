import type { ComponentProps } from 'react'
import { cx } from './cx'
import styles from './Field.module.css'

export function Input({ className, ...rest }: ComponentProps<'input'>) {
  return <input {...rest} className={cx(styles.control, className)} />
}
