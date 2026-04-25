import { Link } from '@/components/Link'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldDescription, FieldGroup } from '@/components/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'
import { Spinner } from '@/components/ui/spinner'
import { clearPendingEmail, getPendingEmail } from '@/data/session.functions'
import { authClient } from '@/lib/auth-client'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { AlertCircleIcon, CircleCheckIcon } from 'lucide-react'
import { useEffect, useState, useTransition } from 'react'
import z from 'zod'

export const Route = createFileRoute('/_auth/verify-email')({
  component: RouteComponent,
  beforeLoad: async ({ search: { redirectTo } }) => {
    const email = await getPendingEmail()

    if (!email) {
      throw redirect({ to: '/login', search: { redirectTo } })
    }

    return { email }
  },
})

const formSchema = z.object({
  otp: z.string().length(6, 'Please enter the full 6-digit code.'),
})
type FormSchema = z.infer<typeof formSchema>

function RouteComponent() {
  const { redirectTo } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [isPending, startTransition] = useTransition()
  const { email } = Route.useRouteContext()

  const [authErrorMsg, setAuthErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    setCountdown(60)
  }, [])

  useEffect(() => {
    if (countdown <= 0) return
    const id = setInterval(() => setCountdown((c) => c - 1), 1000)
    return () => clearInterval(id)
  }, [countdown])

  const form = useForm({
    formId: 'verify-email-form',
    defaultValues: {
      otp: '',
    } as FormSchema,
    validators: {
      onDynamic: formSchema,
    },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value: { otp } }) => {
      setAuthErrorMsg('')
      setSuccessMsg('')

      const { error } = await authClient.emailOtp.verifyEmail({
        email,
        otp,
        fetchOptions: {
          onSuccess: async () => {
            await clearPendingEmail()
            await navigate({ to: redirectTo ?? '/home', replace: true })
          },
        },
      })

      if (error) {
        setAuthErrorMsg(
          error.message || 'Verification failed, please try again',
        )
      }
    },
  })

  function handleResend() {
    startTransition(async () => {
      setAuthErrorMsg('')
      setSuccessMsg('')

      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: 'email-verification',
        fetchOptions: {
          onSuccess: () => {
            setSuccessMsg(
              'A new verification code has been sent to your email.',
            )
            setCountdown(60)
          },
        },
      })

      if (error) {
        setAuthErrorMsg(
          error.message || 'Failed to resend code, please try again',
        )
      }
    })
  }

  return (
    <Card className="@container w-full max-w-full max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:shadow-none sm:max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Verify your email</CardTitle>
        <CardDescription>
          Enter the 6-digit code sent to your email address
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id={form.formId}
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            {authErrorMsg && (
              <Alert variant="destructive" className="text-start">
                <AlertCircleIcon />
                <AlertDescription>{authErrorMsg}</AlertDescription>
              </Alert>
            )}
            {successMsg && (
              <Alert variant="default" className="text-start">
                <CircleCheckIcon />
                <AlertDescription>{successMsg}</AlertDescription>
              </Alert>
            )}
            <form.Field name="otp">
              {(field) => (
                <>
                  <Field
                    orientation="vertical"
                    className="items-center justify-center"
                  >
                    <InputOTP
                      maxLength={6}
                      value={field.state.value}
                      onChange={field.handleChange}
                      onComplete={() => form.handleSubmit()}
                      containerClassName="justify-center"
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </Field>
                </>
              )}
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                form={form.formId}
                type="submit"
                disabled={!canSubmit || isSubmitting}
              >
                {isSubmitting && <Spinner />}
                Verify email
              </Button>
            )}
          </form.Subscribe>
          <FieldDescription className="text-center">
            Didn&apos;t receive a code?{' '}
            <Button
              type="button"
              variant="link"
              className="px-0"
              disabled={isPending || countdown > 0}
              onClick={handleResend}
            >
              {isPending && <Spinner />}
              {countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
            </Button>
          </FieldDescription>
          <FieldDescription className="text-center">
            <Link to="/login" search={{ redirectTo }}>
              Back to login
            </Link>
          </FieldDescription>
        </Field>
      </CardFooter>
    </Card>
  )
}
