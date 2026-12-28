import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface SettingsPreferences {
  theme: 'cyan' | 'amber' | 'emerald'
  motionPreference: 'system' | 'reduce' | 'full'
  contrastPreference: 'system' | 'high'
}

/** Every supported value, in display order. */
export const preferenceOptions: {
  readonly [K in keyof SettingsPreferences]: readonly SettingsPreferences[K][]
} = {
  theme: ['cyan', 'amber', 'emerald'],
  motionPreference: ['system', 'reduce', 'full'],
  contrastPreference: ['system', 'high'],
}

export interface SettingsState {
  preferences: SettingsPreferences
}

export const defaultPreferences: SettingsPreferences = {
  theme: 'cyan',
  motionPreference: 'system',
  contrastPreference: 'system',
}

const initialState: SettingsState = {
  preferences: defaultPreferences,
}

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setPreferences(state, action: PayloadAction<Partial<SettingsPreferences>>) {
      state.preferences = { ...state.preferences, ...action.payload }
    },
    resetPreferences(state) {
      state.preferences = defaultPreferences
    },
  },
})

export const { setPreferences, resetPreferences } = settingsSlice.actions
export default settingsSlice.reducer
