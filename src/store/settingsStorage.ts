import type { SettingsPreferences } from './slices/settingsSlice'
import { defaultPreferences, preferenceOptions } from './slices/settingsSlice'

export const SETTINGS_STORAGE_KEY = 'salman-os:settings:v1'

/** Reads saved preferences. Anything missing or invalid falls back to its default. */
export function loadPreferences(): SettingsPreferences {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    const saved: unknown = raw === null ? null : JSON.parse(raw)
    if (typeof saved !== 'object' || saved === null) return defaultPreferences

    const pick = <K extends keyof SettingsPreferences>(key: K): SettingsPreferences[K] =>
      preferenceOptions[key].find((value) => value === (saved as Record<string, unknown>)[key]) ??
      defaultPreferences[key]

    return {
      theme: pick('theme'),
      motionPreference: pick('motionPreference'),
      contrastPreference: pick('contrastPreference'),
    }
  } catch {
    // Malformed JSON, or storage blocked by the browser.
    return defaultPreferences
  }
}

/** Calls back when another tab changes the saved preferences. */
export function onPreferencesChangedElsewhere(callback: () => void) {
  if (typeof window === 'undefined') return
  window.addEventListener('storage', (event) => {
    // A null key means the other tab cleared all storage
    if (event.key === SETTINGS_STORAGE_KEY || event.key === null) callback()
  })
}

export function savePreferences(preferences: SettingsPreferences) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    // Storage blocked or full: the preference still applies until the page closes.
  }
}
