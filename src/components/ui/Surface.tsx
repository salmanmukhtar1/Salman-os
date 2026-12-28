import type { ComponentProps } from 'react'
import { cx } from './cx'
import styles from './Surface.module.css'

export interface SurfaceProps extends ComponentProps<'div'> {
  as?: 'div' | 'section' | 'article'
  level?: 'window' | 'elevated'
}

export function Surface({ as: Tag = 'div', level = 'window', className, ...rest }: SurfaceProps) {
  return <Tag {...rest} className={cx(styles.surface, styles[level], className)} />
}
