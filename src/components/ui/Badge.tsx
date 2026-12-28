import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Circle, CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react'
import { cx } from './cx'
import styles from './Badge.module.css'

export type BadgeStatus = 'neutral' | 'info' | 'success' | 'warning' | 'error'

// Every status has its own icon, so meaning never depends on colour alone.
const icons: Record<BadgeStatus, LucideIcon> = {
  neutral: Circle,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleX,
}

export interface BadgeProps {
  status?: BadgeStatus
  /** Text that states the status in words. */
  children: ReactNode
}

export function Badge({ status = 'neutral', children }: BadgeProps) {
  const Icon = icons[status]
  return (
    <span className={cx(styles.badge, styles[status])}>
      <Icon size={12} aria-hidden="true" />
      {children}
    </span>
  )
}
