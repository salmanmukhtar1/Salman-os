import { apps } from './apps'
import { Nameplate } from './Nameplate'
import styles from './Launcher.module.css'

/** The home screen on mobile, where the dock has no room for names. */
export function Launcher({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className={styles.home}>
      <div className={styles.title}>
        <Nameplate />
        <p className={styles.tagline} data-quiet>
          An interactive developer portfolio.
        </p>
      </div>
      <section className={styles.launcher} aria-labelledby="launcher-title">
        <h2 id="launcher-title" className={styles.heading} data-quiet>
          Open an application
        </h2>
        <ul className={styles.grid}>
          {apps.map((app) => (
            <li key={app.id}>
              <button type="button" className={styles.tile} onClick={() => onOpen(app.id)}>
                <app.icon size={22} className={styles.icon} aria-hidden="true" />
                {app.title}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
