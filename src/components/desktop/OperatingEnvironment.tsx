import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useDocumentTitle } from '../../app/useDocumentTitle'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { focusNextWindow, setCommandPaletteOpen } from '../../store/slices/desktopSlice'
import { NeuralFlow } from '../neural/NeuralFlow'
import { Window } from '../windows/Window'
import { appContents } from './appContents'
import { apps } from './apps'
import { CommandPalette } from './CommandPalette'
import { DesktopHome } from './DesktopHome'
import { Dock } from './Dock'
import { Intro } from './Intro'
import { hasSeenIntro } from './introStorage'
import { Launcher } from './Launcher'
import { isNextWindowShortcut, isPaletteShortcut } from './shortcuts'
import { StatusBar } from './StatusBar'
import { useAppActions, useRouteWindows } from './useAppWindows'
import { dockButtonId } from './dockButtonId'
import styles from './OperatingEnvironment.module.css'

type IntroState = 'playing' | 'fading' | 'done'

/** Plays only on a first arrival at "/", and never when motion is reduced. */
function useIntro() {
  const location = useLocation()
  const motion = useAppSelector((state) => state.settings.preferences.motionPreference)
  const [intro, setIntro] = useState<IntroState>(() => {
    const reduced =
      motion === 'reduce' ||
      (motion === 'system' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    const firstArrival = location.key === 'default' && location.pathname === '/'
    return firstArrival && !reduced && !hasSeenIntro() ? 'playing' : 'done'
  })
  const enter = useCallback(() => setIntro('fading'), [])
  const finish = useCallback(() => setIntro('done'), [])
  return { intro, enter, finish }
}

function useDesktopShortcuts(enabled: boolean) {
  const dispatch = useAppDispatch()
  useEffect(() => {
    if (!enabled) return
    const handleKeyDown = (event: KeyboardEvent) => {
      // Behind an open dialog, anything these shortcuts reveal would be unusable
      if (document.querySelector('dialog[open]')) return
      if (isPaletteShortcut(event)) dispatch(setCommandPaletteOpen(true))
      else if (isNextWindowShortcut(event)) dispatch(focusNextWindow())
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enabled, dispatch])
}

/** When the last visible window goes away, focus returns to its dock button. */
function useFocusReturn(activeWindowId: string | null) {
  const location = useLocation()
  const previous = useRef(activeWindowId)
  useEffect(() => {
    if (!activeWindowId && previous.current) {
      document.getElementById(dockButtonId(previous.current))?.focus()
    }
    previous.current = activeWindowId
  }, [activeWindowId])

  // Following a link can replace the content that held it. Focus stays in the window.
  useEffect(() => {
    if (activeWindowId && document.activeElement === document.body) {
      document
        .querySelector<HTMLElement>(`[data-window="${activeWindowId}"]`)
        ?.focus({ preventScroll: true })
    }
  }, [activeWindowId, location])
}

export function OperatingEnvironment() {
  useRouteWindows()
  const { openApp, closeApp, openProject, showDesktop } = useAppActions()
  const { intro, enter, finish } = useIntro()
  const activeWindowId = useAppSelector((state) => state.desktop.activeWindowId)
  const openWindowIds = useAppSelector((state) => state.desktop.openWindowIds)
  const paletteOpen = useAppSelector((state) => state.desktop.commandPaletteOpen)
  useDesktopShortcuts(intro !== 'playing' && !paletteOpen)
  useFocusReturn(activeWindowId)
  useDocumentTitle(apps.find((app) => app.id === activeWindowId)?.title)

  return (
    <>
      <div className={styles.environment} inert={intro === 'playing'}>
        <NeuralFlow />
        <StatusBar />
        <main className={styles.workspace}>
          {/* Stylesheets show one of the two: the first on desktop, the second on mobile */}
          {activeWindowId === null && (
            <>
              <DesktopHome onOpen={openApp} />
              <Launcher onOpen={openApp} />
            </>
          )}
          {/* Registry order, not stacking order, so the DOM never reshuffles */}
          {apps.map(
            (app) =>
              openWindowIds.includes(app.id) && (
                <Window
                  key={app.id}
                  app={app}
                  Content={appContents[app.id]}
                  onClose={closeApp}
                />
              ),
          )}
        </main>
        <Dock onOpen={openApp} />
      </div>
      {paletteOpen && (
        <CommandPalette
          onOpenApp={openApp}
          onOpenProject={openProject}
          onShowDesktop={showDesktop}
        />
      )}
      {intro !== 'done' && <Intro onEnter={enter} onFinished={finish} />}
    </>
  )
}
