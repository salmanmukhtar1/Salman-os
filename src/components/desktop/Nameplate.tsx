import { profile } from '../../features/profile/profile'
import styles from './Nameplate.module.css'

/** The owner's name, set directly on the wallpaper. The home screens decide its size. */
export function Nameplate({ id }: { id?: string }) {
  return (
    <h2 id={id} className={styles.name} data-quiet>
      {profile.name}
    </h2>
  )
}
