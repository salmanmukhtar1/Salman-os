import { RotateCcw } from 'lucide-react'
import type { Option } from '../../components/ui/OptionGroup'
import { shortcutModifier } from '../../components/desktop/shortcuts'
import { Button, OptionGroup } from '../../components/ui'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import type { SettingsPreferences } from '../../store/slices/settingsSlice'
import {
  defaultPreferences,
  preferenceOptions,
  resetPreferences,
  setPreferences,
} from '../../store/slices/settingsSlice'
import shared from '../app.module.css'
import styles from './SettingsApp.module.css'

type Text<Value extends string> = Record<Value, { label: string; description: string }>

const themeText: Text<SettingsPreferences['theme']> = {
  cyan: { label: 'Cyan', description: 'The default accent.' },
  amber: { label: 'Amber', description: 'A warm accent.' },
  emerald: { label: 'Emerald', description: 'A green accent.' },
}
const motionText: Text<SettingsPreferences['motionPreference']> = {
  system: { label: 'System', description: "Follows your device's reduced-motion setting." },
  reduce: { label: 'Reduce', description: 'Turns off animations and the startup intro. The background stays still.' },
  full: { label: 'Full', description: 'Always animates, even if your device asks for less.' },
}
const contrastText: Text<SettingsPreferences['contrastPreference']> = {
  system: { label: 'System', description: "Follows your device's contrast setting." },
  high: { label: 'High', description: 'Brighter secondary text and stronger borders.' },
}

const themeOptions: Option<SettingsPreferences['theme']>[] = preferenceOptions.theme.map(
  (value) => ({
    value,
    ...themeText[value],
    sample: <span className={styles.swatch} data-swatch={value} aria-hidden="true" />,
  }),
)
const motionOptions = preferenceOptions.motionPreference.map((value) => ({
  value,
  ...motionText[value],
}))
const contrastOptions = preferenceOptions.contrastPreference.map((value) => ({
  value,
  ...contrastText[value],
}))

const shortcuts = [
  { keys: `${shortcutModifier}K`, action: 'Search applications, repositories and themes' },
  { keys: "Ctrl+' or Ctrl+`", action: 'Switch to the next window (apostrophe or backtick key)' },
  { keys: 'Double-click a title bar', action: 'Maximize or restore the window' },
  { keys: 'Arrow keys', action: "Move the window, while its top-left icon has focus" },
  { keys: 'Shift+Arrow keys', action: 'Resize the window, while its top-left icon has focus' },
]

export function SettingsApp() {
  const dispatch = useAppDispatch()
  const preferences = useAppSelector((state) => state.settings.preferences)
  const isDefault =
    preferences.theme === defaultPreferences.theme &&
    preferences.motionPreference === defaultPreferences.motionPreference &&
    preferences.contrastPreference === defaultPreferences.contrastPreference

  return (
    <div className={shared.app}>
      <div className={shared.stack}>
        <h3>Appearance and accessibility</h3>
        <p className={shared.secondary}>
          Changes apply immediately and are remembered in this browser.
        </p>
      </div>
      <OptionGroup
        legend="Theme"
        description="The accent colour for buttons, links, focus outlines and active items."
        options={themeOptions}
        value={preferences.theme}
        onChange={(theme) => dispatch(setPreferences({ theme }))}
      />
      <OptionGroup
        legend="Motion"
        description="How windows, buttons, the background and the startup intro move."
        options={motionOptions}
        value={preferences.motionPreference}
        onChange={(motionPreference) => dispatch(setPreferences({ motionPreference }))}
      />
      <OptionGroup
        legend="Contrast"
        description="How strongly text and borders stand out from the background."
        options={contrastOptions}
        value={preferences.contrastPreference}
        onChange={(contrastPreference) => dispatch(setPreferences({ contrastPreference }))}
      />
      <div>
        <Button disabled={isDefault} onClick={() => dispatch(resetPreferences())}>
          <RotateCcw size={16} aria-hidden="true" />
          Restore defaults
        </Button>
      </div>
      <section className={styles.shortcuts} aria-labelledby="settings-shortcuts">
        <h3 id="settings-shortcuts">Keyboard and mouse shortcuts</h3>
        <dl>
          {shortcuts.map(({ keys, action }) => (
            <div key={keys}>
              <dt>{keys}</dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
