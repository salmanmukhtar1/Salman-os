import type { FormEvent, KeyboardEvent } from 'react'
import { memo, useLayoutEffect, useRef } from 'react'
import { isMobile } from '../../components/desktop/viewport'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setPreferences } from '../../store/slices/settingsSlice'
import type { TerminalEntry } from '../../store/slices/terminalSlice'
import {
  addEntry,
  clearHistory,
  setCurrentInput,
  setHistoryIndex,
} from '../../store/slices/terminalSlice'
import { runCommand } from './commands'
import styles from './TerminalApp.module.css'

const PROMPT = 'visitor@salman.os:~$'

/** Memoized, so typing does not re-render earlier output. */
const Log = memo(function Log({ entries }: { entries: TerminalEntry[] }) {
  return (
    <div role="log" aria-label="Terminal output">
      {entries.map((entry) => (
        <p key={entry.id} className={styles.entry} data-type={entry.type}>
          {entry.type === 'input' && <span className={styles.prompt}>{PROMPT} </span>}
          {entry.type === 'error' && <span className="visually-hidden">Error: </span>}
          {entry.text}
        </p>
      ))}
    </div>
  )
})

export function TerminalApp() {
  const dispatch = useAppDispatch()
  const { history, currentInput, historyIndex } = useAppSelector((state) => state.terminal)
  const projects = useAppSelector((state) => state.projects.projects)
  const theme = useAppSelector((state) => state.settings.preferences.theme)
  const screen = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    screen.current!.scrollTop = screen.current!.scrollHeight
  }, [history])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const line = currentInput.trim()
    dispatch(setCurrentInput(''))
    dispatch(setHistoryIndex(-1))
    if (!line) return

    const result = runCommand(line, { projects, theme })
    if (result.type === 'clear') {
      dispatch(clearHistory())
      return
    }
    if (result.type === 'theme') dispatch(setPreferences({ theme: result.theme }))
    dispatch(addEntry('input', line))
    dispatch(addEntry(result.type === 'error' ? 'error' : 'output', result.text))
  }

  /** historyIndex counts back from the newest command; -1 is the empty new line. */
  const browseHistory = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    const inputs = history.filter((entry) => entry.type === 'input')
    const step = event.key === 'ArrowUp' ? 1 : -1
    const next = Math.max(-1, Math.min(historyIndex + step, inputs.length - 1))
    if (next === historyIndex) return
    dispatch(setHistoryIndex(next))
    dispatch(setCurrentInput(next === -1 ? '' : inputs[inputs.length - 1 - next].text))
  }

  // Clicking anywhere focuses the input, unless the visitor is selecting text
  const focusInput = () => {
    if (window.getSelection()?.isCollapsed !== false) input.current!.focus()
  }

  return (
    <div ref={screen} className={styles.terminal} onClick={focusInput}>
      <p className={styles.welcome}>
        Simulated terminal. It runs only its own commands, never real ones on your device.
        <br />
        Type &quot;help&quot; for available commands.
      </p>
      <Log entries={history} />
      <form className={styles.line} onSubmit={submit}>
        <span className={styles.prompt} aria-hidden="true">
          {PROMPT}
        </span>
        <input
          ref={input}
          className={styles.input}
          aria-label="Terminal command"
          aria-describedby="terminal-hint"
          value={currentInput}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          // On mobile, focusing straight away would cover the window with a keyboard
          data-window-focus={isMobile() ? undefined : ''}
          onChange={(event) => dispatch(setCurrentInput(event.target.value))}
          onKeyDown={browseHistory}
        />
      </form>
      <span id="terminal-hint" className="visually-hidden">
        Enter runs the command. Up and down arrows browse earlier commands.
      </span>
    </div>
  )
}
