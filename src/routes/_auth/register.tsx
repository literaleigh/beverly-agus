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
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { setPendingEmail } from '@/data/session.functions'
import { authClient } from '@/lib/auth-client'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { createFileRoute } from '@tanstack/react-router'
import { AlertCircleIcon, EyeClosedIcon, EyeIcon } from 'lucide-react'
import { useState } from 'react'
import z from 'zod'

export const Route = createFileRoute('/_auth/register')({
  component: RouteComponent,
})

const formSchema = z
  .object({
    name: z.string().min(1, 'Name is required'),
    email: z.email('Please enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
type FormSchema = z.infer<typeof formSchema>

function RouteComponent() {
  const { redirectTo } = Route.useSearch()
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [authErrorMsg, setAuthErrorMsg] = useState('')
  const navigate = Route.useNavigate()

  const form = useForm({
    formId: 'register-form',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    } as FormSchema,
    validators: {
      onDynamic: formSchema,
    },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value: { name, email, password } }) => {
      setAuthErrorMsg('')
      const { error } = await authClient.signUp.email({
        email,
        password,
        name,
        fetchOptions: {
          onSuccess: async () => {
            await setPendingEmail({ data: { email } })
            await navigate({
              to: '/verify-email',
              search: { redirectTo },
              replace: true,
            })
          },
        },
      })

      if (error) {
        setAuthErrorMsg(error.message || 'Server error, please try again')
      }
    },
  })

  return (
    <Card className="@container w-full max-w-full max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:shadow-none sm:max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>
          Enter your details below to create your account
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
            <form.Field name="name">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="text"
                      placeholder="Your name"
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
                      autoComplete="new-email"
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
            <form.Field name="password">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        type={isPasswordShown ? 'text' : 'password'}
                        placeholder="Enter password"
                        autoComplete="new-password"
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
            <form.Field name="confirmPassword">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>
                      Confirm Password
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id={field.name}
                        name={field.name}
                        type={isPasswordShown ? 'text' : 'password'}
                        placeholder="Confirm password"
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
                Create account
              </Button>
            )}
          </form.Subscribe>
          <FieldDescription className="text-center">
            Already have an account?{' '}
            <Link to="/login" search={{ redirectTo }}>
              Login
            </Link>
          </FieldDescription>
        </Field>
      </CardFooter>
    </Card>
  )
}
