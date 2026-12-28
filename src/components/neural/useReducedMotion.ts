import { useSyncExternalStore } from 'react'
import { useAppSelector } from '../../store/hooks'

const query = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** The Motion setting, or the device's own when it is set to "System". */
export function useReducedMotion() {
  const preference = useAppSelector((state) => state.settings.preferences.motionPreference)
  const device = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
  return preference === 'system' ? device : preference === 'reduce'
}
