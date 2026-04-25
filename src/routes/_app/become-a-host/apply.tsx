import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { z } from 'zod'
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  CrownIcon,
  LoaderIcon,
  MapPinIcon,
  SendIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { authClient } from '@/lib/auth-client'
import { Dropzone, DropzoneEmptyState } from '@/components/kibo-ui/dropzone'
import {
  getUploadUrlFn,
  hostApplicationKeys,
  latestHostApplicationQueryOptions,
  submitHostApplicationMutationOptions,
} from '@/data/host-application.functions'

const applySchema = z.object({
  phone: z.string().min(1, 'Phone is required'),
  address: z.string().min(1, 'Address is required'),
  idFile: z.instanceof(File).nullable(),
  idImageKey: z.string({ error: 'ID upload is required' }).min(1),
})

type ApplyForm = z.infer<typeof applySchema>

export const Route = createFileRoute('/_app/become-a-host/apply')({
  component: RouteComponent,
  loader: async ({ context: { queryClient } }) => {
    await queryClient.ensureQueryData(latestHostApplicationQueryOptions())
  },
})

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center gap-x-0.5">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/become-a-host">
            <ArrowLeftIcon className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Apply</h1>
        <p></p>
      </div>
      {children}
    </div>
  )
}

function RouteComponent() {
  const { data: application } = useSuspenseQuery(
    latestHostApplicationQueryOptions(),
  )

  if (application?.status === 'pending') {
    return (
      <PageShell>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BadgeCheckIcon />
            </EmptyMedia>
            <EmptyTitle>Application under review</EmptyTitle>
            <EmptyDescription>
              Our team is reviewing your application. You'll be notified once a
              decision is made.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" asChild>
              <Link to="/become-a-host">View Status</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </PageShell>
    )
  }

  if (application?.status === 'approved') {
    return (
      <PageShell>
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CrownIcon />
            </EmptyMedia>
            <EmptyTitle>You're already a host</EmptyTitle>
            <EmptyDescription>
              Your application was approved. You can start listing your space.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/host">Host Dashboard</Link>
            </Button>
          </EmptyContent>
        </Empty>
      </PageShell>
    )
  }

  return (
    <PageShell>
      <ApplicationForm />
    </PageShell>
  )
}

function ApplicationForm() {
  const { session } = Route.useRouteContext()
  const user = session.user
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isUploading, setIsUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const { mutate, isPending } = useMutation({
    ...submitHostApplicationMutationOptions(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: hostApplicationKeys.mine(),
      })
      router.navigate({ to: '/become-a-host' })
    },
  })

  const form = useForm({
    formId: 'host-application',
    defaultValues: {
      phone: user.phone ?? '',
      address: user.address ?? '',
      idFile: null,
      idImageKey: '',
    } as ApplyForm,
    validators: { onDynamic: applySchema },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value }) => {
      if (
        value.phone !== (user.phone ?? '') ||
        value.address !== (user.address ?? '')
      ) {
        await authClient.updateUser({
          phone: value.phone,
          address: value.address,
        })
        await router.invalidate()
      }
      mutate(value.idImageKey)
    },
  })

  return (
    <form
      id={form.formId}
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <form.Field name="phone">
        {(field) => (
          <Field>
            <FieldLabel>Phone number</FieldLabel>
            <InputGroup className="font-mono">
              <InputGroupAddon>
                <InputGroupText>+63</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                type="tel"
                placeholder="9XX XXX XXXX"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
            </InputGroup>
          </Field>
        )}
      </form.Field>

      <form.Field name="address">
        {(field) => (
          <Field>
            <FieldLabel>Address</FieldLabel>
            <InputGroup>
              <InputGroupInput
                placeholder="Enter your address"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
              />
              <InputGroupAddon align="inline-start">
                <MapPinIcon className="size-4" />
              </InputGroupAddon>
            </InputGroup>
          </Field>
        )}
      </form.Field>

      <form.Field name="idFile">
        {(field) => (
          <Field>
            <FieldLabel>Government-issued ID</FieldLabel>
            <Dropzone
              accept={{ 'image/*': [] }}
              maxFiles={1}
              disabled={isUploading}
              src={field.state.value ? [field.state.value] : undefined}
              onDrop={async (files) => {
                const file = files[0]
                field.handleChange(file)
                setPreviewUrl(URL.createObjectURL(file))
                setIsUploading(true)
                try {
                  const { url, key } = await getUploadUrlFn({
                    data: { filename: file.name },
                  })
                  await fetch(url, {
                    method: 'PUT',
                    body: file,
                    headers: { 'Content-Type': file.type },
                  })
                  form.setFieldValue('idImageKey', key)
                } finally {
                  setIsUploading(false)
                }
              }}
            >
              {isUploading ? (
                <div className="flex flex-col items-center justify-center gap-2">
                  <LoaderIcon className="size-5 animate-spin" />
                  <p className="text-muted-foreground text-sm">Uploading...</p>
                </div>
              ) : previewUrl ? (
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={previewUrl}
                    alt="ID preview"
                    className="max-h-40 rounded-md object-contain"
                  />
                  <p className="text-muted-foreground text-xs">
                    Click or drag to replace
                  </p>
                </div>
              ) : (
                <DropzoneEmptyState />
              )}
            </Dropzone>
          </Field>
        )}
      </form.Field>

      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting] as const}
      >
        {([canSubmit, isSubmitting]) => (
          <Button
            className="self-end"
            type="submit"
            disabled={!canSubmit || isSubmitting || isPending || isUploading}
          >
            {isSubmitting || isPending ? (
              <LoaderIcon data-icon="inline-start" className="animate-spin" />
            ) : (
              <SendIcon data-icon="inline-start" />
            )}
            Submit
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
