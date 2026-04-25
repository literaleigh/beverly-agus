import { revalidateLogic, useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { SearchIcon, XIcon } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const filterSchema = z.object({
  priceRange: z.array(z.number()),
  customMin: z.string(),
  customMax: z.string(),
})

type FilterSchema = z.infer<typeof filterSchema>

export function AdvancedFilterDialog({ open, onOpenChange }: Props) {
  const navigate = useNavigate()
  const form = useForm({
    formId: 'advanced-filter-form',
    defaultValues: {
      priceRange: [2000, 10000],
      customMin: '',
      customMax: '',
    } as FilterSchema,
    validators: {
      onDynamic: filterSchema,
    },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value }) => {
      const minPrice =
        value.customMin !== '' ? Number(value.customMin) : value.priceRange[0]
      const maxPrice =
        value.customMax !== '' ? Number(value.customMax) : value.priceRange[1]
      await navigate({
        to: '/search',
        search: { q: '', from: '/home', minPrice, maxPrice },
      })
      onOpenChange(false)
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Advanced Filter</DialogTitle>
        </DialogHeader>
        <form
          id={form.formId}
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <form.Subscribe
            selector={(s) =>
              s.values.customMin !== '' || s.values.customMax !== ''
            }
          >
            {(hasCustom) => (
              <FieldGroup className="py-4">
                <form.Field name="priceRange">
                  {(field) => (
                    <Field>
                      <div className="flex items-center justify-between">
                        <FieldLabel>Price Range</FieldLabel>
                        <span className="text-muted-foreground text-sm">
                          ₱{field.state.value[0]?.toLocaleString()} – ₱
                          {field.state.value[1]?.toLocaleString()}
                        </span>
                      </div>
                      <Slider
                        min={0}
                        max={20000}
                        step={500}
                        value={field.state.value}
                        onValueChange={field.handleChange}
                        disabled={hasCustom}
                      />
                    </Field>
                  )}
                </form.Field>
                <Field>
                  <div className="flex items-center justify-between">
                    <FieldLabel>Custom Range</FieldLabel>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!hasCustom}
                      onClick={() => {
                        form.setFieldValue('customMin', '')
                        form.setFieldValue('customMax', '')
                      }}
                    >
                      <XIcon data-icon="inline-start" />
                      Clear
                    </Button>
                  </div>
                  <div className="flex items-center gap-x-2">
                    <form.Field name="customMin">
                      {(field) => (
                        <Input
                          id={field.name}
                          name={field.name}
                          type="number"
                          placeholder="Min"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                        />
                      )}
                    </form.Field>
                    <span className="text-muted-foreground">–</span>
                    <form.Field name="customMax">
                      {(field) => (
                        <Input
                          id={field.name}
                          name={field.name}
                          type="number"
                          placeholder="Max"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                        />
                      )}
                    </form.Field>
                  </div>
                </Field>
              </FieldGroup>
            )}
          </form.Subscribe>
          <div className="flex justify-end gap-x-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">
              <SearchIcon data-icon="inline-start" />
              Search
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
