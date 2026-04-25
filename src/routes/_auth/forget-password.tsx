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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import {
  clearPendingEmail,
  getPendingEmail,
  getPendingOtp,
  setPendingEmail,
} from '@/data/session.functions'
import { authClient } from '@/lib/auth-client'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { AlertCircleIcon } from 'lucide-react'
import { useState } from 'react'
import z from 'zod'

export const Route = createFileRoute('/_auth/forget-password')({
  component: RouteComponent,
  beforeLoad: async () => {
    const [email, otp] = await Promise.all([getPendingEmail(), getPendingOtp()])

    return { pendingEmail: email ?? null, pendingOtp: otp ?? null }
  },
})

function RouteComponent() {
  const { pendingEmail, pendingOtp } = Route.useRouteContext()

  if (pendingOtp && pendingEmail) {
    return <ResetPasswordCard email={pendingEmail} otp={pendingOtp} />
  }

  return <RequestResetCard />
}

function RequestResetCard() {
  const { redirectTo } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [authErrorMsg, setAuthErrorMsg] = useState('')

  const formSchema = z.object({
    email: z.email('Please enter a valid email address.'),
  })

  const form = useForm({
    formId: 'forget-password-form',
    defaultValues: { email: '' },
    validators: { onDynamic: formSchema },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value: { email } }) => {
      setAuthErrorMsg('')
      const { error } = await authClient.emailOtp.requestPasswordReset({
        email,
        fetchOptions: {
          onSuccess: async () => {
            await setPendingEmail({ data: { email } })
            await navigate({ to: 'otp', search: { redirectTo } })
          },
        },
      })

      if (error) {
        setAuthErrorMsg(
          error.message || 'Failed to send reset code, please try again',
        )
      }
    },
  })

  return (
    <Card className="@container w-full max-w-full max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:shadow-none sm:max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Forgot your password?</CardTitle>
        <CardDescription>
          Enter your email and we&apos;ll send you a reset code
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
            <form.Field name="email">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      placeholder="m@example.com"
                      required
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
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
                Send reset code
              </Button>
            )}
          </form.Subscribe>
          <FieldDescription className="text-center">
            Remember your password?{' '}
            <Link to="/login" search={{ redirectTo }}>
              Login
            </Link>
          </FieldDescription>
        </Field>
      </CardFooter>
    </Card>
  )
}

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>

function ResetPasswordCard({ email, otp }: { email: string; otp: string }) {
  const { redirectTo } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [authErrorMsg, setAuthErrorMsg] = useState('')

  const form = useForm({
    formId: 'reset-password-form',
    defaultValues: { password: '', confirmPassword: '' } as ResetPasswordSchema,
    validators: { onDynamic: resetPasswordSchema },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value: { password } }) => {
      setAuthErrorMsg('')
      const { error } = await authClient.emailOtp.resetPassword({
        email,
        otp,
        password,
        fetchOptions: {
          onSuccess: async () => {
            await clearPendingEmail()
            await navigate({ to: redirectTo ?? '/login' })
          },
        },
      })

      if (error) {
        setAuthErrorMsg(
          error.message || 'Failed to reset password, please try again',
        )
      }
    },
  })

  return (
    <Card className="@container w-full max-w-full max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:shadow-none sm:max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Choose a new password</CardTitle>
        <CardDescription>Enter a new password for {email}</CardDescription>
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
            <form.Field name="password">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>New password</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      placeholder="Enter new password"
                      required
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            </form.Field>
            <form.Field name="confirmPassword">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Confirm password
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="password"
                      placeholder="Confirm new password"
                      required
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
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
                Reset password
              </Button>
            )}
          </form.Subscribe>
          <FieldDescription className="text-center">
            Remember your password?{' '}
            <Link to="/login" search={{ redirectTo }}>
              Login
            </Link>
          </FieldDescription>
        </Field>
      </CardFooter>
    </Card>
  )
}
