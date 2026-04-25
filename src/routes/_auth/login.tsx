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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Spinner } from '@/components/ui/spinner'
import { setPendingEmail } from '@/data/session.functions'
import { authClient } from '@/lib/auth-client'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import {
  FacebookLogoIcon,
  GoogleLogoIcon,
  UserCircleDashedIcon,
} from '@phosphor-icons/react/dist/ssr'
import { AlertCircleIcon, EyeClosedIcon, EyeIcon } from 'lucide-react'
import { useState, useTransition } from 'react'
import z from 'zod'

export const Route = createFileRoute('/_auth/login')({
  component: RouteComponent,
})

const formSchema = z.object({
  email: z.email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  rememberMe: z.boolean(),
})
type FormSchema = z.infer<typeof formSchema>

function RouteComponent() {
  const { redirectTo } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [authErrorMsg, setAuthErrorMsg] = useState('')
  const [isSocialPending, startSocialTransition] = useTransition()

  const form = useForm({
    formId: 'login-form',
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    } as FormSchema,
    validators: {
      onDynamic: formSchema,
    },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value: { email, password, rememberMe } }) => {
      setAuthErrorMsg('')
      const { error } = await authClient.signIn.email({
        email,
        password,
        rememberMe,
        fetchOptions: {
          onSuccess: async () => {
            await navigate({ to: redirectTo ?? '/home', replace: true })
          },
          onError: async (ctx) => {
            if (ctx.error.status === 403) {
              await setPendingEmail({ data: { email } })
              await navigate({
                to: '/verify-email',
                search: { redirectTo },
                replace: true,
              })
            }
          },
        },
      })

      if (error) {
        setAuthErrorMsg(error.message || 'Server error, please try again')
      }
    },
  })

  const handleGoogle = () => {
    startSocialTransition(async () => {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: redirectTo ?? '/home',
      })
      if (error)
        setAuthErrorMsg(error.message || 'Server error, please try again')
    })
  }

  const handleFacebook = () => {
    startSocialTransition(async () => {
      const { error } = await authClient.signIn.social({
        provider: 'facebook',
        callbackURL: redirectTo ?? '/home',
      })
      if (error)
        setAuthErrorMsg(error.message || 'Server error, please try again')
    })
  }

  const handleGuest = () => {
    startSocialTransition(async () => {
      const { error } = await authClient.signIn.anonymous({
        fetchOptions: {
          onSuccess: async () => {
            await navigate({ to: redirectTo ?? '/home', replace: true })
          },
        },
      })
      if (error)
        setAuthErrorMsg(error.message || 'Server error, please try again')
    })
  }

  return (
    <Card className="@container w-full max-w-full max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:shadow-none sm:max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Login to your account</CardTitle>
        <CardDescription>
          Enter your email below to login to your account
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
            <div className="flex flex-col gap-3">
              <form.Field name="password">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <div className="flex items-center">
                        <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                        <Link
                          to="/forget-password"
                          className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                        >
                          Forgot your password?
                        </Link>
                      </div>
                      <InputGroup>
                        <InputGroupInput
                          id={field.name}
                          name={field.name}
                          type={isPasswordShown ? 'text' : 'password'}
                          placeholder="Enter password"
                          required
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          aria-invalid={isInvalid}
                        />
                        <InputGroupAddon
                          className="cursor-pointer"
                          onClick={() => setIsPasswordShown((prev) => !prev)}
                          align="inline-end"
                        >
                          {isPasswordShown ? <EyeIcon /> : <EyeClosedIcon />}
                        </InputGroupAddon>
                      </InputGroup>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="rememberMe">
                {(rememberField) => (
                  <Field orientation="horizontal">
                    <Checkbox
                      id="rememberMe"
                      checked={rememberField.state.value}
                      onCheckedChange={(checked) =>
                        rememberField.handleChange(Boolean(checked))
                      }
                    />
                    <FieldLabel htmlFor="rememberMe" className="font-normal">
                      Remember Me
                    </FieldLabel>
                  </Field>
                )}
              </form.Field>
            </div>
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
                disabled={!canSubmit || isSubmitting || isSocialPending}
              >
                {isSubmitting && <Spinner />}
                Login
              </Button>
            )}
          </form.Subscribe>
          <p className='before:bg-border after:bg-border flex items-center gap-x-2 text-sm leading-none before:h-px before:flex-1 before:content-[""] after:h-px after:flex-1 after:content-[""]'>
            or
          </p>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <div className="grid grid-cols-1 gap-x-4 gap-y-2 @sm:grid-cols-3">
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleGoogle}
                  disabled={isSocialPending || isSubmitting}
                >
                  <GoogleLogoIcon weight="bold" />
                  Google
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleFacebook}
                  disabled={isSocialPending || isSubmitting}
                >
                  <FacebookLogoIcon weight="bold" />
                  Facebook
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleGuest}
                  disabled={isSocialPending || isSubmitting}
                >
                  <UserCircleDashedIcon />
                  Guest
                </Button>
              </div>
            )}
          </form.Subscribe>
          <FieldDescription className="text-center">
            Don&apos;t have an account?{' '}
            <Link to="/register" search={{ redirectTo }}>
              Sign up
            </Link>
          </FieldDescription>
        </Field>
      </CardFooter>
    </Card>
  )
}
