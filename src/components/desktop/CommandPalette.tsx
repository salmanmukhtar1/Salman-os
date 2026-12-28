import type { FormEvent, KeyboardEvent, MouseEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { focusNextWindow, setCommandPaletteOpen } from '../../store/slices/desktopSlice'
import { setPreferences } from '../../store/slices/settingsSlice'
import { Field, Input } from '../ui'
import styles from './CommandPalette.module.css'
import type { PaletteAction } from './paletteCommands'
import { findCommands } from './paletteCommands'
import { isMobile } from './viewport'

const LIST_ID = 'palette-results'
const optionId = (commandId: string) => `palette-${commandId}`

interface CommandPaletteProps {
  onOpenApp: (id: string) => void
  onOpenProject: (id: string) => void
  onShowDesktop: () => void
}

/** Keyboard search. The native dialog handles Escape, focus and the backdrop. */
export function CommandPalette({ onOpenApp, onOpenProject, onShowDesktop }: CommandPaletteProps) {
  const dispatch = useAppDispatch()
  const projects = useAppSelector((state) => state.projects.projects)
  const theme = useAppSelector((state) => state.settings.preferences.theme)
  const hasVisibleWindow = useAppSelector((state) => state.desktop.activeWindowId !== null)
  const hasOtherWindow = useAppSelector(({ desktop }) =>
    desktop.openWindowIds.some((id) => id !== desktop.activeWindowId),
  )
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [highlighted, setHighlighted] = useState(0)
  const matches = findCommands(query, { projects, theme, hasVisibleWindow, hasOtherWindow })
  const current = matches.at(highlighted)
  const currentId = current && optionId(current.id)

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal()
  }, [])

  useEffect(() => {
    if (currentId) document.getElementById(currentId)?.scrollIntoView({ block: 'nearest' })
  }, [currentId])

  const run = (action: PaletteAction) => {
    dialog.current!.close() // restores focus first, then an opened window takes it
    // The browser reports the close a moment later. Waiting for that would lose a quick Ctrl+K.
    dispatch(setCommandPaletteOpen(false))
    if (action.type === 'app') onOpenApp(action.id)
    else if (action.type === 'project') onOpenProject(action.id)
    else if (action.type === 'theme') dispatch(setPreferences({ theme: action.theme }))
    else if (action.type === 'next-window') dispatch(focusNextWindow())
    else onShowDesktop()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (current) run(current.action)
  }

  const moveHighlight = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (step === 0 || matches.length === 0) return
    event.preventDefault()
    setHighlighted((highlighted + step + matches.length) % matches.length)
  }

  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === dialog.current) dialog.current.close()
  }

  return (
    <dialog
      ref={dialog}
      className={styles.palette}
      aria-label="Search SALMAN.OS"
      onClose={() => dispatch(setCommandPaletteOpen(false))}
      onClick={closeOnBackdrop}
    >
      <form className={styles.content} onSubmit={submit}>
        <Field
          label="Search applications, repositories and themes"
          hint={
            isMobile()
              ? 'Tap a result to open it, or outside this box to close.'
              : 'Up and down arrows choose, Enter opens, Escape closes.'
          }
        >
          {(control) => (
            <Input
              {...control}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={matches.length > 0}
              aria-controls={matches.length > 0 ? LIST_ID : undefined}
              aria-activedescendant={currentId}
              value={query}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                setQuery(event.target.value)
                setHighlighted(0)
              }}
              onKeyDown={moveHighlight}
            />
          )}
        </Field>
        {matches.length > 0 && (
          <ul id={LIST_ID} role="listbox" aria-label="Results" className={styles.results}>
            {matches.map((command, index) => (
              <li
                key={command.id}
                id={optionId(command.id)}
                role="option"
                aria-selected={index === highlighted}
                className={styles.result}
                onPointerMove={() => setHighlighted(index)}
                onClick={() => run(command.action)}
              >
                <command.icon size={18} aria-hidden="true" />
                <span className={styles.label}>{command.label}</span>
                <span className={styles.kind}>{command.kind}</span>
              </li>
            ))}
          </ul>
        )}
        <p role="status" className={styles.empty}>
          {matches.length === 0 && 'No results'}
        </p>
      </form>
    </dialog>
  )
}
