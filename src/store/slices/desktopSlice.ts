import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface DesktopState {
  /** The front window, or null when no window is visible. */
  activeWindowId: string | null
  /** Every open window in stacking order: the last one is in front. */
  openWindowIds: string[]
  /** Open windows that are currently hidden. Always a subset of openWindowIds. */
  minimizedWindowIds: string[]
  commandPaletteOpen: boolean
}

const initialState: DesktopState = {
  activeWindowId: null,
  openWindowIds: [],
  minimizedWindowIds: [],
  commandPaletteOpen: false,
}

const without = (ids: string[], id: string) => ids.filter((other) => other !== id)

function bringToFront(state: DesktopState, id: string) {
  state.openWindowIds = [...without(state.openWindowIds, id), id]
  state.minimizedWindowIds = without(state.minimizedWindowIds, id)
  state.activeWindowId = id
}

/** Activates the front-most window that is still visible. */
function activateTopWindow(state: DesktopState) {
  state.activeWindowId =
    state.openWindowIds.findLast((id) => !state.minimizedWindowIds.includes(id)) ?? null
}

const desktopSlice = createSlice({
  name: 'desktop',
  initialState,
  reducers: {
    /** Opens a window, or restores and focuses it if it is already open. */
    openWindow(state, action: PayloadAction<string>) {
      if (state.activeWindowId !== action.payload) bringToFront(state, action.payload)
    },
    closeWindow(state, action: PayloadAction<string>) {
      if (!state.openWindowIds.includes(action.payload)) return
      state.openWindowIds = without(state.openWindowIds, action.payload)
      state.minimizedWindowIds = without(state.minimizedWindowIds, action.payload)
      if (state.activeWindowId === action.payload) activateTopWindow(state)
    },
    focusWindow(state, action: PayloadAction<string>) {
      if (state.activeWindowId === action.payload) return
      if (state.openWindowIds.includes(action.payload)) bringToFront(state, action.payload)
    },
    minimizeWindow(state, action: PayloadAction<string>) {
      const id = action.payload
      if (!state.openWindowIds.includes(id) || state.minimizedWindowIds.includes(id)) return
      state.minimizedWindowIds.push(id)
      if (state.activeWindowId === id) activateTopWindow(state)
    },
    minimizeAllWindows(state) {
      state.minimizedWindowIds = [...state.openWindowIds]
      state.activeWindowId = null
    },
    /** Brings the rear-most window forward, restoring it if minimized. Repeating visits all. */
    focusNextWindow(state) {
      const next = state.openWindowIds.find((id) => id !== state.activeWindowId)
      if (next !== undefined) bringToFront(state, next)
    },
    setCommandPaletteOpen(state, action: PayloadAction<boolean>) {
      state.commandPaletteOpen = action.payload
    },
  },
})

export const {
  openWindow,
  closeWindow,
  focusWindow,
  minimizeWindow,
  minimizeAllWindows,
  focusNextWindow,
  setCommandPaletteOpen,
} = desktopSlice.actions
export default desktopSlice.reducer
