import type { ComponentProps } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cx } from './cx'
import styles from './Button.module.css'
import spin from './Spin.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant
  /** Shows a spinner and blocks activation. */
  loading?: boolean
}

export function Button({
  variant = 'secondary',
  loading = false,
  type = 'button',
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(styles.button, styles[variant], className)}
    >
      {loading && <LoaderCircle size={16} className={spin.spin} aria-hidden="true" />}
      {children}
    </button>
  )
}
