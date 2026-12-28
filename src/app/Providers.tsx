import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { store } from '../store'
import { PreferencesSync } from './PreferencesSync'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <PreferencesSync />
      {children}
    </Provider>
  )
}
