import { LoaderCircle } from 'lucide-react'
import styles from './Feedback.module.css'
import spin from './Spin.module.css'

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className={styles.loading}>
      <LoaderCircle size={18} className={spin.spin} aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
