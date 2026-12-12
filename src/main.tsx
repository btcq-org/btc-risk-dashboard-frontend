import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { HeroUIProvider } from '@heroui/react'
// Same self-hosted fonts as qbtc.net's journey site (JourneyLayout): Geist + Geist Mono.
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './index.css'
import './i18n/config'
import { router } from './router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HeroUIProvider>
      <RouterProvider router={router} />
    </HeroUIProvider>
  </StrictMode>,
)
