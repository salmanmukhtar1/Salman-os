import { useEffect, useState } from 'react'
import { Button } from '../ui'
import { markIntroSeen } from './introStorage'
import styles from './Intro.module.css'

type Stage = 'startup' | 'welcome' | 'leaving'

// 1.3s + 2.4s + 0.3s = 4 seconds in total
const stageDuration: Record<Stage, number> = { startup: 1300, welcome: 2400, leaving: 300 }

interface IntroProps {
  /** The desktop may be used from here on; the intro is only fading out. */
  onEnter: () => void
  onFinished: () => void
}

export function Intro({ onEnter, onFinished }: IntroProps) {
  const [stage, setStage] = useState<Stage>('startup')

  useEffect(() => {
    markIntroSeen()
  }, [])

  useEffect(() => {
    if (stage === 'leaving') onEnter()
    const timer = setTimeout(() => {
      if (stage === 'startup') setStage('welcome')
      else if (stage === 'welcome') setStage('leaving')
      else onFinished()
    }, stageDuration[stage])
    return () => clearTimeout(timer)
  }, [stage, onEnter, onFinished])

  useEffect(() => {
    const skipOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setStage('leaving')
    }
    window.addEventListener('keydown', skipOnEscape)
    return () => window.removeEventListener('keydown', skipOnEscape)
  }, [])

  return (
    <section
      className={styles.intro}
      data-stage={stage}
      aria-label="Welcome"
      inert={stage === 'leaving'}
    >
      <p className={styles.mark}>
        SALMAN.OS
        <span className={styles.cursor} />
      </p>
      <p className={styles.message}>Welcome. Explore this portfolio as an operating environment.</p>
      <Button
        variant={stage === 'startup' ? 'secondary' : 'primary'}
        autoFocus
        onClick={() => setStage('leaving')}
      >
        {stage === 'startup' ? 'Skip intro' : 'Enter desktop'}
      </Button>
    </section>
  )
}
