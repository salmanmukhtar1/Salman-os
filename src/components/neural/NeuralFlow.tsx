import { memo, useEffect, useRef } from 'react'
import { useAppSelector } from '../../store/hooks'
import type { NeuralFlow as Flow } from './neuralFlow'
import { startNeuralFlow } from './neuralFlow'
import styles from './NeuralFlow.module.css'
import { useReducedMotion } from './useReducedMotion'

/** The theme's accent, as PreferencesSync has just applied it to the page. */
const accentColor = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim()

/**
 * The living background behind the desktop. Purely decorative: it takes no clicks
 * and is hidden from assistive technology. Place it directly inside the desktop's
 * root element. Removing it restores the plain background.
 */
export const NeuralFlow = memo(function NeuralFlow() {
  const theme = useAppSelector((state) => state.settings.preferences.theme)
  const animated = !useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const flow = useRef<Flow | null>(null)

  useEffect(() => {
    const desktop = canvas.current!.parentElement!.parentElement!
    flow.current = startNeuralFlow(canvas.current!, desktop, { animated, color: accentColor() })
    return () => flow.current?.stop()
  }, [animated])

  useEffect(() => flow.current?.setColor(accentColor()), [theme])

  return (
    <div className={styles.flow} aria-hidden="true">
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  )
})
