import type { ComponentProps } from 'react'
import { ExternalLink as ExternalIcon } from 'lucide-react'
import type { ButtonVariant } from './Button'
import { cx } from './cx'
import styles from './Button.module.css'

export interface ExternalLinkProps extends Omit<ComponentProps<'a'>, 'target' | 'rel'> {
  href: string
  variant?: ButtonVariant
}

/** A link to another site, styled as a button. Opens in a new tab. */
export function ExternalLink({
  variant = 'secondary',
  className,
  children,
  ...rest
}: ExternalLinkProps) {
  return (
    <a
      {...rest}
      target="_blank"
      rel="noopener noreferrer"
      className={cx(styles.button, styles[variant], className)}
    >
      {children}
      <ExternalIcon size={16} aria-hidden="true" />
      <span className="visually-hidden">(opens in a new tab)</span>
    </a>
  )
}
