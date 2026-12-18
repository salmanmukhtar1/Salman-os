import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface DesktopState {
  activeWindowId: string | null
  openWindowIds: string[]
  commandPaletteOpen: boolean
}

const initialState: DesktopState = {
  activeWindowId: null,
  openWindowIds: [],
  commandPaletteOpen: false,
}

const desktopSlice = createSlice({
  name: 'desktop',
  initialState,
  reducers: {
    openWindow(state, action: PayloadAction<string>) {
      if (!state.openWindowIds.includes(action.payload)) {
        state.openWindowIds.push(action.payload)
      }
      state.activeWindowId = action.payload
    },
    closeWindow(state, action: PayloadAction<string>) {
      state.openWindowIds = state.openWindowIds.filter((id) => id !== action.payload)
      if (state.activeWindowId === action.payload) {
        state.activeWindowId = state.openWindowIds[state.openWindowIds.length - 1] ?? null
      }
    },
    focusWindow(state, action: PayloadAction<string>) {
      if (state.openWindowIds.includes(action.payload)) {
        state.activeWindowId = action.payload
      }
    },
    setCommandPaletteOpen(state, action: PayloadAction<boolean>) {
      state.commandPaletteOpen = action.payload
    },
  },
})

export const { openWindow, closeWindow, focusWindow, setCommandPaletteOpen } =
  desktopSlice.actions
export default desktopSlice.reducer
