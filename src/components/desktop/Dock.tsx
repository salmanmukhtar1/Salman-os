import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { minimizeWindow } from '../../store/slices/desktopSlice'
import type { DesktopApp } from './apps'
import { apps } from './apps'
import { dockButtonId } from './dockButtonId'
import { isMobile } from './viewport'
import styles from './Dock.module.css'

type WindowState = 'closed' | 'open' | 'minimized' | 'active'

function DockButton({ app, onOpen }: { app: DesktopApp; onOpen: (id: string) => void }) {
  const dispatch = useAppDispatch()
  const state = useAppSelector(({ desktop }): WindowState => {
    if (desktop.activeWindowId === app.id) return 'active'
    if (desktop.minimizedWindowIds.includes(app.id)) return 'minimized'
    return desktop.openWindowIds.includes(app.id) ? 'open' : 'closed'
  })

  const handleClick = () => {
    if (state === 'active' && !isMobile()) dispatch(minimizeWindow(app.id))
    else onOpen(app.id)
  }

  return (
    <button
      type="button"
      id={dockButtonId(app.id)}
      className={styles.button}
      data-state={state}
      aria-label={state === 'closed' ? app.title : `${app.title}, ${state}`}
      onClick={handleClick}
    >
      <app.icon size={20} aria-hidden="true" />
      <span className={styles.label}>{app.title}</span>
    </button>
  )
}

export function Dock({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <nav className={styles.dock} aria-label="Applications">
      <ul className={styles.list}>
        {apps.map((app) => (
          <li key={app.id}>
            <DockButton app={app} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
