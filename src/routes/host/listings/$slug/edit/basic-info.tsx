import { useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { MinusIcon, PhilippinePesoIcon, PlusIcon } from 'lucide-react'
import { editListingStore } from '@/store/edit-listing-store'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { ButtonGroup } from '@/components/ui/button-group'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/host/listings/$slug/edit/basic-info')({
  component: RouteComponent,
})

const basicInfoSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string(),
  address: z.string().min(1, 'Address is required'),
  price: z.number().min(500, 'Minimum price is ₱500'),
})

function RouteComponent() {
  const storeState = editListingStore.state

  const form = useForm({
    formId: 'editBasicInfoForm',
    defaultValues: {
      name: storeState.name,
      description: storeState.description,
      address: storeState.address,
      price: storeState.price ?? 0,
    },
    validators: {
      onDynamic: basicInfoSchema,
    },
    validationLogic: revalidateLogic(),
    listeners: {
      onChange: ({ formApi }) => {
        const values = formApi.state.values
        editListingStore.setState((s) => ({
          ...s,
          name: values.name,
          description: values.description,
          address: values.address,
          price: values.price || null,
        }))
      },
    },
  })

  useEffect(() => {
    editListingStore.setState((s) => ({
      ...s,
      validateCurrentStep: async () => {
        await form.handleSubmit()
        return form.state.isValid
      },
    }))
    return () => {
      editListingStore.setState((s) => ({ ...s, validateCurrentStep: null }))
    }
  }, [form])

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-y-8 py-4">
      <span>
        <h1 className="text-3xl font-bold">Describe your listing</h1>
        <p className="text-muted-foreground text-lg">
          Update the basic details tenants will see
        </p>
      </span>
      <form id={form.formId} onSubmit={(e) => e.preventDefault()}>
        <FieldGroup className="grid grid-cols-2">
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
                    placeholder="e.g. Sunny Studio near campus"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                  />
                  <FieldDescription>
                    A catchy name to attract potential tenants
                  </FieldDescription>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>

          <form.Field name="address">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Address</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="text"
                    placeholder="Full street address"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>

          <form.Field name="description">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field className="col-span-full" data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    placeholder="Tell potential tenants what makes your place special"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>

          <form.Field name="price">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field className="col-span-full" data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>Monthly Rent</FieldLabel>
                  <ButtonGroup className="items-center">
                    <ButtonGroup>
                      <Button
                        type="button"
                        className="gap-1 text-xs [&_svg]:size-3.5!"
                        variant="outline"
                        onClick={() =>
                          field.setValue((v) => Math.max(0, v - 100))
                        }
                      >
                        <MinusIcon />
                        100
                      </Button>
                      <Button
                        type="button"
                        className="gap-1 text-xs [&_svg]:size-3.5!"
                        variant="outline"
                        onClick={() =>
                          field.setValue((v) => Math.max(0, v - 10))
                        }
                      >
                        <MinusIcon />
                        10
                      </Button>
                    </ButtonGroup>
                    <ButtonGroup>
                      <InputGroup>
                        <InputGroupAddon>
                          <InputGroupText>
                            <PhilippinePesoIcon className="size-4" />
                          </InputGroupText>
                        </InputGroupAddon>
                        <InputGroupInput
                          id={field.name}
                          pattern="[0-9]*"
                          name={field.name}
                          type="text"
                          inputMode="numeric"
                          placeholder="Monthly rent"
                          value={field.state.value || ''}
                          onBlur={field.handleBlur}
                          onChange={(e) =>
                            field.handleChange(
                              e.target.value ? Number(e.target.value) : 0,
                            )
                          }
                          aria-invalid={isInvalid}
                        />
                      </InputGroup>
                    </ButtonGroup>
                    <ButtonGroup>
                      <Button
                        type="button"
                        className="gap-1 text-xs [&_svg]:size-3.5!"
                        variant="outline"
                        onClick={() => field.setValue((v) => v + 10)}
                      >
                        <PlusIcon />
                        10
                      </Button>
                      <Button
                        type="button"
                        className="gap-1 text-xs [&_svg]:size-3.5!"
                        variant="outline"
                        onClick={() => field.setValue((v) => v + 100)}
                      >
                        <PlusIcon />
                        100
                      </Button>
                    </ButtonGroup>
                  </ButtonGroup>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>
        </FieldGroup>
      </form>
    </div>
  )
}
