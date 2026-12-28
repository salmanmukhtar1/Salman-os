import { useCallback, useLayoutEffect, useRef } from 'react'
import type { Location } from 'react-router-dom'
import { useStore } from 'react-redux'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import type { RootState } from '../../store'
import { useAppDispatch } from '../../store/hooks'
import {
  closeWindow,
  minimizeAllWindows,
  openWindow,
  setCommandPaletteOpen,
} from '../../store/slices/desktopSlice'
import { apps } from './apps'
import { isMobile } from './viewport'

/**
 * On mobile an application is a page, so opening one adds a history entry and
 * the device's back button returns home. Applications without a route record
 * their id here, on the "/" entry.
 */
interface AppLocationState {
  appId?: string
  openedFromHome?: boolean
}

const readState = (location: Location) => (location.state ?? {}) as AppLocationState

/** The application the current history entry points to, if any. */
function appIdFor(location: Location): string | undefined {
  // "/projects/:projectId" -> "projects", "/" -> "". Routes ignore case, so this must too.
  const id = location.pathname.split('/')[1].toLowerCase() || readState(location).appId
  return apps.find((app) => app.id === id)?.id
}

/** Keeps windows in step with the address bar. Call once, in the desktop shell. */
export function useRouteWindows() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const dispatch = useAppDispatch()
  const store = useStore<RootState>()
  const previousAppId = useRef<string | undefined>(undefined)
  // Windows that exist only because the visitor navigated to their route
  const openedByRoute = useRef(new Set<string>())

  // Leaving the desktop for the 404 page must not leave search open for the return
  useLayoutEffect(() => () => void dispatch(setCommandPaletteOpen(false)), [dispatch])

  useLayoutEffect(() => {
    const appId = appIdFor(location)
    const previous = previousAppId.current
    previousAppId.current = appId

    // Search belongs to the page it was opened on
    if (navigationType === 'POP') dispatch(setCommandPaletteOpen(false))

    // Going back or forward, going home, and switching panels on mobile all
    // leave the previous application. A link to another one keeps both open.
    // A window opened from the dock stays: going back only undoes the navigation.
    const leaving = navigationType === 'POP' || appId === undefined
    if (previous && previous !== appId) {
      if (isMobile() || (leaving && openedByRoute.current.has(previous))) {
        dispatch(closeWindow(previous))
        openedByRoute.current.delete(previous)
      }
    }

    if (appId) {
      if (!store.getState().desktop.openWindowIds.includes(appId)) openedByRoute.current.add(appId)
      dispatch(openWindow(appId))
    } else if (isMobile()) dispatch(minimizeAllWindows())
  }, [location, navigationType, dispatch, store])
}

/** Opens and closes applications. On desktop this never adds history entries. */
export function useAppActions() {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const openApp = useCallback(
    (id: string) => {
      const current = appIdFor(location)
      if (!isMobile() || current === id) {
        dispatch(openWindow(id))
        return
      }
      const state: AppLocationState = {
        appId: id,
        openedFromHome: current ? readState(location).openedFromHome : true,
      }
      // Switching panels replaces the entry, so back always leads home.
      void navigate(apps.find((app) => app.id === id)?.path ?? '/', { state, replace: !!current })
    },
    [location, navigate, dispatch],
  )

  const closeApp = useCallback(
    (id: string) => {
      const mobile = isMobile()
      dispatch(closeWindow(id))
      if (mobile) dispatch(minimizeAllWindows())
      if (appIdFor(location) !== id) return
      if (mobile && readState(location).openedFromHome) void navigate(-1)
      else void navigate('/', { replace: true })
    },
    [location, navigate, dispatch],
  )

  const openProject = useCallback(
    (projectId: string) => {
      const state: AppLocationState | undefined = appIdFor(location)
        ? undefined
        : { openedFromHome: true }
      void navigate(`/projects/${projectId}`, { state })
    },
    [location, navigate],
  )

  /** Minimizes every window on desktop. On mobile, leaves the open application. */
  const showDesktop = useCallback(() => {
    const current = appIdFor(location)
    if (isMobile() && current) closeApp(current)
    else dispatch(minimizeAllWindows())
  }, [location, closeApp, dispatch])

  return { openApp, closeApp, openProject, showDesktop }
}
