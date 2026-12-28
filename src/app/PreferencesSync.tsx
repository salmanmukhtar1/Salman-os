import { useLayoutEffect } from 'react'
import { useAppSelector } from '../store/hooks'

/** Mirrors the settings slice onto <html>, where the design tokens read it. */
export function PreferencesSync() {
  const { theme, motionPreference, contrastPreference } = useAppSelector(
    (state) => state.settings.preferences,
  )

  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    dataset.theme = theme
    dataset.motion = motionPreference
    dataset.contrast = contrastPreference
  }, [theme, motionPreference, contrastPreference])

  return null
}
