import type { ComponentProps } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { ButtonVariant } from './Button'
import { cx } from './cx'
import styles from './Button.module.css'

export interface IconButtonProps
  extends Omit<ComponentProps<'button'>, 'children' | 'aria-label'> {
  icon: LucideIcon
  /** Accessible name, also shown as the native tooltip. */
  label: string
  variant?: ButtonVariant
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      title={label}
      {...rest}
      type={type}
      aria-label={label}
      className={cx(styles.button, styles[variant], styles.icon, className)}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  )
}
