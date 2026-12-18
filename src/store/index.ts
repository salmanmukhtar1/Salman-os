import { configureStore } from '@reduxjs/toolkit'
import desktopReducer from './slices/desktopSlice'
import projectsReducer from './slices/projectsSlice'
import terminalReducer from './slices/terminalSlice'
import settingsReducer from './slices/settingsSlice'

export const store = configureStore({
  reducer: {
    desktop: desktopReducer,
    projects: projectsReducer,
    terminal: terminalReducer,
    settings: settingsReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
