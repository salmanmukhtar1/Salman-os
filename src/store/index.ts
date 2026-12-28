import { configureStore } from '@reduxjs/toolkit'
import desktopReducer from './slices/desktopSlice'
import projectsReducer from './slices/projectsSlice'
import terminalReducer from './slices/terminalSlice'
import settingsReducer, { setPreferences } from './slices/settingsSlice'
import {
  loadPreferences,
  onPreferencesChangedElsewhere,
  savePreferences,
} from './settingsStorage'

export const store = configureStore({
  reducer: {
    desktop: desktopReducer,
    projects: projectsReducer,
    terminal: terminalReducer,
    settings: settingsReducer,
  },
  preloadedState: { settings: { preferences: loadPreferences() } },
})

let savedPreferences = store.getState().settings.preferences
store.subscribe(() => {
  const { preferences } = store.getState().settings
  if (preferences === savedPreferences) return
  savedPreferences = preferences
  savePreferences(preferences)
})

// Saving the same values again raises no event, so two tabs cannot loop.
onPreferencesChangedElsewhere(() => store.dispatch(setPreferences(loadPreferences())))

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
