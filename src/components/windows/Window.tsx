import type { ComponentType, KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2, Minus, TriangleAlert, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { focusWindow, minimizeWindow } from '../../store/slices/desktopSlice'
import type { DesktopApp } from '../desktop/apps'
import { isMobile } from '../desktop/viewport'
import { Button, EmptyState, ErrorBoundary, IconButton } from '../ui'
import type { Geometry, ResizeEdge } from './geometry'
import { fit, initialGeometry, resize } from './geometry'
import styles from './Window.module.css'

const KEYBOARD_STEP = 16
const resizeEdges: ResizeEdge[] = ['e', 'w', 's', 'se', 'sw']

const arrowKeys: Record<string, [number, number]> = {
  ArrowLeft: [-KEYBOARD_STEP, 0],
  ArrowRight: [KEYBOARD_STEP, 0],
  ArrowUp: [0, -KEYBOARD_STEP],
  ArrowDown: [0, KEYBOARD_STEP],
}

// Where each window was left, so reopening it restores the place. Kept in
// memory only: a page refresh starts from the default layout.
const lastGeometry = new Map<string, Geometry>()
const lastMaximized = new Set<string>()

/** Without this, Safari selects the window's text while it is dragged or resized. */
function preventTextSelection(event: MouseEvent) {
  if (!(event.target as Element).closest('button')) event.preventDefault()
}

interface DragSession {
  edge: ResizeEdge | null
  startX: number
  startY: number
  start: Geometry
}

interface WindowProps {
  app: DesktopApp
  Content: ComponentType
  onClose: (id: string) => void
}

export const Window = memo(function Window({ app, Content, onClose }: WindowProps) {
  const { id, title, icon: Icon } = app
  const dispatch = useAppDispatch()
  const isActive = useAppSelector((state) => state.desktop.activeWindowId === id)
  const isMinimized = useAppSelector((state) => state.desktop.minimizedWindowIds.includes(id))
  const stackIndex = useAppSelector((state) => state.desktop.openWindowIds.indexOf(id))

  // Position and size live outside React state and Redux: they are written
  // straight to the element, so dragging never re-renders anything.
  const frame = useRef<HTMLElement>(null)
  const geometry = useRef<Geometry | null>(lastGeometry.get(id) ?? null)
  const drag = useRef<DragSession | null>(null)
  const [isMaximized, setIsMaximized] = useState(() => lastMaximized.has(id))

  const workspace = () => {
    const parent = frame.current!.parentElement!
    return { width: parent.clientWidth, height: parent.clientHeight }
  }

  const draw = useCallback((next: Geometry) => {
    const { style } = frame.current!
    style.transform = `translate(${next.x}px, ${next.y}px)`
    style.width = `${next.width}px`
    style.height = `${next.height}px`
  }, [])

  const place = useCallback(
    (next: Geometry) => {
      geometry.current = next
      lastGeometry.set(id, next)
      draw(next)
    },
    [draw, id],
  )

  const changeMaximized = (next: boolean) => {
    if (next) lastMaximized.add(id)
    else lastMaximized.delete(id)
    setIsMaximized(next)
  }

  // The stack index when the window opened decides its offset from the centre.
  const openedAt = useRef(stackIndex)

  useLayoutEffect(() => {
    const layout = () => {
      if (isMobile()) return // CSS makes the window a full panel
      place(
        geometry.current
          ? fit(geometry.current, workspace())
          : initialGeometry(workspace(), openedAt.current),
      )
      // The normal geometry is kept, ready for when the window is restored
      if (isMaximized) draw({ x: 0, y: 0, ...workspace() })
    }
    layout()
    window.addEventListener('resize', layout)
    return () => window.removeEventListener('resize', layout)
  }, [place, draw, isMaximized])

  useEffect(() => {
    const element = frame.current!
    if (isActive && !element.contains(document.activeElement)) {
      // An application may name the control that should receive focus
      const target = element.querySelector<HTMLElement>('[data-window-focus]') ?? element
      target.focus({ preventScroll: true })
    }
  }, [isActive])

  const raise = () => {
    if (!isActive) dispatch(focusWindow(id))
  }

  const startDrag = (event: PointerEvent<HTMLElement>, edge: ResizeEdge | null) => {
    const onControl = (event.target as Element).closest('button')
    if (event.button !== 0 || onControl || isMobile() || isMaximized || !geometry.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      edge,
      startX: event.clientX,
      startY: event.clientY,
      start: geometry.current,
    }
  }

  // Fires on release, cancellation, and if the element disappears mid-drag.
  const endDrag = () => {
    drag.current = null
  }

  const continueDrag = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) return
    if (event.buttons === 0) {
      // Firefox reports no button as the pointer leaves the page, even while one is
      // held. Back inside the page, it means the release was missed: stop following.
      const { clientX: x, clientY: y } = event
      if (x >= 0 && y >= 0 && x < window.innerWidth && y < window.innerHeight) {
        event.currentTarget.releasePointerCapture(event.pointerId)
        endDrag()
      }
      return
    }
    const { edge, start, startX, startY } = drag.current
    const dx = event.clientX - startX
    const dy = event.clientY - startY
    place(
      edge
        ? resize(start, edge, dx, dy, workspace())
        : fit({ ...start, x: start.x + dx, y: start.y + dy }, workspace()),
    )
  }

  const arrangeByKeyboard = (event: KeyboardEvent) => {
    const delta = arrowKeys[event.key]
    if (!delta || isMaximized || !geometry.current || event.ctrlKey || event.altKey || event.metaKey) return
    event.preventDefault()
    const [dx, dy] = delta
    const current = geometry.current
    place(
      event.shiftKey
        ? resize(current, 'se', dx, dy, workspace())
        : fit({ ...current, x: current.x + dx, y: current.y + dy }, workspace()),
    )
  }

  const titleId = `window-title-${id}`

  return (
    <section
      ref={frame}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      hidden={isMinimized}
      data-window={id}
      data-active={isActive}
      data-maximized={isMaximized}
      className={styles.window}
      style={{ zIndex: stackIndex + 1 }}
      onPointerDownCapture={raise}
      onFocusCapture={raise}
    >
      <header
        className={styles.titleBar}
        onMouseDown={preventTextSelection}
        onPointerDown={(event) => startDrag(event, null)}
        onPointerMove={continueDrag}
        onLostPointerCapture={endDrag}
        onDoubleClick={(event) => {
          const onControl = (event.target as Element).closest('button')
          if (!onControl && !isMobile()) changeMaximized(!isMaximized)
        }}
      >
        <IconButton
          icon={Icon}
          label={`Arrange ${title}`}
          title="Arrow keys move, Shift + arrow keys resize, click resets"
          className={styles.arrange}
          onKeyDown={arrangeByKeyboard}
          onClick={() => {
            changeMaximized(false)
            place(initialGeometry(workspace(), 1))
          }}
        />
        <Icon size={18} className={styles.mobileIcon} aria-hidden="true" />
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <IconButton
          icon={Minus}
          label={`Minimize ${title}`}
          className={styles.desktopControl}
          onClick={() => dispatch(minimizeWindow(id))}
        />
        <IconButton
          icon={isMaximized ? Minimize2 : Maximize2}
          label={`${isMaximized ? 'Restore' : 'Maximize'} ${title}`}
          className={styles.desktopControl}
          onClick={() => changeMaximized(!isMaximized)}
        />
        <IconButton icon={X} label={`Close ${title}`} onClick={() => onClose(id)} />
      </header>
      <div className={styles.body}>
        <ErrorBoundary
          fallback={(retry) => (
            <div role="alert">
              <EmptyState
                icon={TriangleAlert}
                title={`${title} stopped working`}
                description="The rest of SALMAN.OS is not affected."
                action={<Button onClick={retry}>Restart application</Button>}
              />
            </div>
          )}
        >
          <Content />
        </ErrorBoundary>
      </div>
      {!isMaximized &&
        resizeEdges.map((edge) => (
          <div
            key={edge}
            className={styles.resizeHandle}
            data-edge={edge}
            onMouseDown={preventTextSelection}
            onPointerDown={(event) => startDrag(event, edge)}
            onPointerMove={continueDrag}
            onLostPointerCapture={endDrag}
          />
        ))}
    </section>
  )
})
