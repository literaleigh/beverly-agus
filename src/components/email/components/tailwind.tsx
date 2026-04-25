import { Tailwind, pixelBasedPreset } from '@react-email/components'
import type { ReactNode } from 'react'

type Props = {
  children?: ReactNode
}
export const TailwindEmail = ({ children }: Props) => {
  return (
    <Tailwind
      config={{
        presets: [pixelBasedPreset],
        // theme: {
        //   extend: {
        //     fontFamily: {
        //       sans: ['"Nunito Variable"', 'sans‑serif'],
        //       mono: ['"JetBrains Mono Variable"', 'monospace'],
        //     },
        //     colors: {
        //       primary: '#f54a00',
        //       'primary-foreground': '#fff7ed',
        //       'primary-dark': '#ff6900',
        //       'primary-dark-foreground': '#fff7ed',
        //     },
        //   },
        // },
      }}
    >
      {children}
    </Tailwind>
  )
}
