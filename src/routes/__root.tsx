import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import StoreDevtools from '../lib/demo-store-devtools'

import TanStackQueryProvider from '../integrations/tanstack-query/root-provider'

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import { pacerDevtoolsPlugin } from '@tanstack/react-pacer-devtools'

import { ProgressProvider } from '@bprogress/react'
import appCss from '../styles.css?url'
import { clientEnv } from '@/env/client'

import type { QueryClient } from '@tanstack/react-query'
import { PusherProvider } from '@/components/PusherProvider'
import { Toaster } from '@/components/ui/sonner'
import { AutumnProvider } from 'autumn-js/react'

interface MyRouterContext {
  queryClient: QueryClient
}

const THEME_INIT_SCRIPT = `(function(){try{var stored=window.localStorage.getItem('theme');var mode=(stored==='light'||stored==='dark'||stored==='auto')?stored:'auto';var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var resolved=mode==='auto'?(prefersDark?'dark':'light'):mode;var root=document.documentElement;root.classList.remove('light','dark');root.classList.add(resolved);if(mode==='auto'){root.removeAttribute('data-theme')}else{root.setAttribute('data-theme',mode)}root.style.colorScheme=resolved;}catch(e){}})();`

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'TanStack Start Starter',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
    scripts: [
      {
        defer: true,
        src: `${clientEnv.VITE_UMAMI_URL}/script.js`,
        'data-website-id': clientEnv.VITE_UMAMI_WEBSITE_ID,
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="font-sans wrap-anywhere antialiased selection:bg-[rgba(79,184,178,0.24)]">
        <ProgressProvider disableStyle options={{ showSpinner: false }} />
        <Toaster />
        <AutumnProvider
          betterAuthUrl={clientEnv.VITE_BETTER_AUTH_URL}
          includeCredentials
        >
          <TanStackQueryProvider>
            <PusherProvider>{children}</PusherProvider>
            <TanStackDevtools
              config={{
                position: 'bottom-right',
              }}
              plugins={[
                {
                  name: 'Tanstack Router',
                  render: <TanStackRouterDevtoolsPanel />,
                },
                StoreDevtools,
                TanStackQueryDevtools,
                pacerDevtoolsPlugin(),
              ]}
            />
          </TanStackQueryProvider>
        </AutumnProvider>
        <Scripts />
      </body>
    </html>
  )
}
