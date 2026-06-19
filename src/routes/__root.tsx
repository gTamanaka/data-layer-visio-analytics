import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { StrictMode } from 'react'
import { LanguageSwitcher } from '../../devtools/LanguageSwitcher'
import { ThemeSwitcher } from '../../devtools/ThemeSwitcher'
import { VisioLoginPanel } from '../../devtools/VisioLoginPanel'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <StrictMode>
      <Outlet />
      {import.meta.env.DEV && (
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            {
              name: 'Language',
              render: <LanguageSwitcher />,
            },
            {
              name: 'Theme',
              render: <ThemeSwitcher />,
            },
            {
              name: 'Visio Login',
              render: <VisioLoginPanel />,
            },
          ]}
        />
      )}
    </StrictMode>
  )
}
