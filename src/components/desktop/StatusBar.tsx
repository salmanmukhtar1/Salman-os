import { useEffect, useState, useSyncExternalStore } from 'react'
import { Search, Wifi, WifiOff } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setCommandPaletteOpen } from '../../store/slices/desktopSlice'
import { Button } from '../ui'
import { apps } from './apps'
import { shortcutModifier } from './shortcuts'
import styles from './StatusBar.module.css'

const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })

function Clock() {
  const [now, setNow] = useState(() => new Date())

  // Wakes once per minute, just after the minute changes.
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), 60_000 - (Date.now() % 60_000) + 20)
    return () => clearTimeout(timer)
  }, [now])

  return (
    <time dateTime={now.toISOString()} className={styles.clock}>
      <span className={styles.wide}>{dateFormat.format(now)}</span>
      <span>{timeFormat.format(now)}</span>
    </time>
  )
}

function subscribeToConnection(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

/** Reports the browser's real connection state. */
function ConnectionStatus() {
  const online = useSyncExternalStore(subscribeToConnection, () => navigator.onLine)
  const Icon = online ? Wifi : WifiOff
  return (
    <span role="status" className={styles.status}>
      <Icon size={16} aria-hidden="true" />
      <span>{online ? 'Online' : 'Offline'}</span>
    </span>
  )
}

export function StatusBar() {
  const dispatch = useAppDispatch()
  const activeId = useAppSelector((state) => state.desktop.activeWindowId)
  const activeTitle = apps.find((app) => app.id === activeId)?.title

  return (
    <header className={styles.bar}>
      <h1 className={styles.identity}>SALMAN.OS</h1>
      <span className={styles.active}>{activeTitle}</span>
      <Button
        variant="ghost"
        className={styles.search}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={() => dispatch(setCommandPaletteOpen(true))}
      >
        <Search size={16} aria-hidden="true" />
        Search
        <kbd className={styles.wide}>{shortcutModifier}K</kbd>
      </Button>
      <ConnectionStatus />
      <Clock />
    </header>
  )
}
