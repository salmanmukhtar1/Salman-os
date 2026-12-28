// Development-only entry for /design-system.html. Not part of the production build.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import '../index.css'
import { Providers } from '../app/Providers'
import { DesignSystemPreview } from './DesignSystemPreview'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <MemoryRouter>
        <DesignSystemPreview />
      </MemoryRouter>
    </Providers>
  </StrictMode>,
)
