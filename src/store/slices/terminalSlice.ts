import { createSlice, nanoid } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface TerminalEntry {
  id: string
  type: 'input' | 'output' | 'error'
  text: string
}

export interface TerminalState {
  history: TerminalEntry[]
  currentInput: string
  historyIndex: number
}

const initialState: TerminalState = {
  history: [],
  currentInput: '',
  historyIndex: -1,
}

const terminalSlice = createSlice({
  name: 'terminal',
  initialState,
  reducers: {
    addEntry: {
      reducer(state, action: PayloadAction<TerminalEntry>) {
        state.history.push(action.payload)
      },
      prepare(type: TerminalEntry['type'], text: string) {
        return { payload: { id: nanoid(), type, text } }
      },
    },
    setCurrentInput(state, action: PayloadAction<string>) {
      state.currentInput = action.payload
    },
    setHistoryIndex(state, action: PayloadAction<number>) {
      state.historyIndex = action.payload
    },
    clearHistory(state) {
      state.history = []
      state.currentInput = ''
      state.historyIndex = -1
    },
  },
})

export const { addEntry, setCurrentInput, setHistoryIndex, clearHistory } =
  terminalSlice.actions
export default terminalSlice.reducer
