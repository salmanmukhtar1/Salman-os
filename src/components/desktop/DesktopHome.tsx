import { ArrowRight } from 'lucide-react'
import { useAppSelector } from '../../store/hooks'
import { useReducedMotion } from '../neural/useReducedMotion'
import { apps } from './apps'
import { Nameplate } from './Nameplate'
import { shortcutModifier } from './shortcuts'
import styles from './DesktopHome.module.css'

/** In the order a visitor asks: who is this, what have they made, can I try it. */
const actions = [
  { id: 'profile', label: 'Explore Profile' },
  { id: 'projects', label: 'View Projects' },
  { id: 'terminal', label: 'Launch Terminal' },
].map((action) => ({ ...action, opens: apps.find((app) => app.id === action.id)!.title }))

// `data-quiet` asks NEURAL FLOW to stay clear of text set on the wallpaper

function Welcome({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section className={styles.welcome} aria-labelledby="welcome-title">
      <div className={styles.title}>
        <p className={styles.eyebrow} data-quiet>
          Welcome to SALMAN.OS
        </p>
        <Nameplate id="welcome-title" />
        <div className={styles.intro} data-quiet>
          <p className={styles.tagline}>An interactive developer portfolio.</p>
          <p className={styles.lead}>Explore this portfolio as an operating environment.</p>
        </div>
      </div>
      <div className={styles.index}>
        <ul className={styles.actions}>
          {actions.map(({ id, label, opens }) => (
            <li key={id}>
              <button type="button" className={styles.action} onClick={() => onOpen(id)}>
                <span className={styles.actionLabel} data-quiet>
                  {label}
                </span>
                <span className={styles.opens} data-quiet>
                  {opens}
                </span>
                <ArrowRight size={20} className={styles.arrow} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.hint} data-quiet>
          <kbd>{shortcutModifier}K</kbd> to search, <kbd>Ctrl+&apos;</kbd> to switch windows.
        </p>
      </div>
    </section>
  )
}

/** Every value is read from the running portfolio. Nothing here is estimated. */
function SystemMonitor() {
  const minimized = useAppSelector((state) => state.desktop.minimizedWindowIds.length)
  const confirmed = useAppSelector(
    (state) =>
      state.projects.projects.filter((project) => project.verificationStatus === 'confirmed')
        .length,
  )
  const { theme, contrastPreference } = useAppSelector((state) => state.settings.preferences)
  const reducedMotion = useReducedMotion()

  const facts = [
    // The desktop is only visible when every open window is minimized
    ['Windows', minimized === 0 ? 'None open' : `${minimized} minimized`],
    ['Repositories', `${confirmed} confirmed`],
    ['Theme', theme],
    ['Motion', reducedMotion ? 'Reduced' : 'Full'],
    ['Contrast', contrastPreference],
  ]

  return (
    <section className={styles.monitor} aria-labelledby="monitor-title">
      <h2 id="monitor-title" className={styles.monitorTitle} data-quiet>
        System
      </h2>
      <dl className={styles.facts} data-quiet>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** The empty desktop. Hidden on mobile, where the Launcher is the home screen. */
export function DesktopHome({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className={styles.home}>
      <div className={styles.page}>
        <Welcome onOpen={onOpen} />
        <SystemMonitor />
      </div>
    </div>
  )
}
