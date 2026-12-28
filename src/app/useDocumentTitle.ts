import { useEffect } from 'react'

/** Names the browser tab and history entries after what is on screen. */
export function useDocumentTitle(title: string | undefined) {
  useEffect(() => {
    document.title = title ? `${title} | SALMAN.OS` : 'SALMAN.OS'
  }, [title])
}
