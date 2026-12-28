import type { ReactNode } from 'react'
import { useDocumentTitle } from './useDocumentTitle'
import styles from './PageLayout.module.css'

interface PageLayoutProps {
  title: string
  children: ReactNode
  /** Navigation links shown below the content. */
  actions: ReactNode
}

export function PageLayout({ title, children, actions }: PageLayoutProps) {
  useDocumentTitle(title)
  return (
    <main className={styles.page}>
      <h1>{title}</h1>
      <div className={styles.content}>{children}</div>
      <nav className={styles.actions} aria-label="Page">
        {actions}
      </nav>
    </main>
  )
}
