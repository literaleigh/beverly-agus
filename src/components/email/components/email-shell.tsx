import { Body, Head, Html } from '@react-email/components'
import { Fonts } from './fonts'
import { TailwindEmail } from './tailwind'
import type { ReactNode } from 'react'

interface VerifyEmailProps {
  children?: ReactNode
}

export const EmailShell = ({ children }: VerifyEmailProps) => (
  <Html>
    <Head>
      <Fonts />
    </Head>
    <TailwindEmail>
      {/* <Body className="bg-white font-sans text-[#24292e]">{children}</Body> */}
      <Body>{children}</Body>
    </TailwindEmail>
  </Html>
)
