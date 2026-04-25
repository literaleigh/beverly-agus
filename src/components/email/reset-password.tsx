import { Container, Preview, Section, Text } from '@react-email/components'
import { EmailShell } from './components/email-shell'
import { defaultPreviewText } from './utils'

export interface ResetPasswordOTPProps {
  otp: string
}

export const ResetPasswordOTP = ({ otp }: ResetPasswordOTPProps) => (
  <EmailShell>
    <Preview>
      Your OTP for Bevy Reset your password {defaultPreviewText}
    </Preview>

    <Container className="mx-auto my-0 max-w-[480px] px-0 pt-5 pb-12">
      <Text className="text-sm font-medium">Bevy</Text>

      <Text className="text-[24px] leading-[1.25]">Reset your password</Text>

      <Section className="rounded-[5px] border border-solid border-[#dedede] p-6 text-center">
        <Text className="mt-0 mb-[10px] text-left">
          Use the OTP below to reset your password.
        </Text>

        <Text className="mt-4 mb-0 text-center text-[28px] font-bold tracking-widest">
          {otp}
        </Text>

        <Text className="mt-4 mb-0 text-left text-sm text-[#6a737d]">
          If you didn't request this, you can safely ignore this email.
        </Text>
      </Section>

      <Text className="mt-[60px] mb-4 text-center text-xs leading-[24px] text-[#6a737d]">
        Fellowship Baptist College・Rizal Street, Kabankalan City, Negros
        Occidental・6111
      </Text>
    </Container>
  </EmailShell>
)
