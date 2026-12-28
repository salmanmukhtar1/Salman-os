import type { LinkProps } from 'react-router-dom'
import { Link } from 'react-router-dom'
import type { ButtonVariant } from './Button'
import { cx } from './cx'
import styles from './Button.module.css'

export interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant
}

/** A router link with button styling. It navigates, so it stays an anchor. */
export function LinkButton({ variant = 'secondary', className, ...rest }: LinkButtonProps) {
  return <Link {...rest} className={cx(styles.button, styles[variant], className)} />
}
