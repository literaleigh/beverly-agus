import { Link, useNavigate } from '@tanstack/react-router'
import { revalidateLogic, useForm } from '@tanstack/react-form'
import { ArrowLeftIcon, SearchIcon, XIcon } from 'lucide-react'
import { z } from 'zod'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { amenities, propertyTypes } from '@/lib/listing-filters'
import { Route } from '../index'

const filterSchema = z.object({
  priceRange: z.array(z.number()),
  customMin: z.string(),
  customMax: z.string(),
  propertyTypes: z.array(z.string()),
  amenities: z.array(z.string()),
  verified: z.boolean(),
})

type FilterSchema = z.infer<typeof filterSchema>

export function SearchFilterPanel() {
  const search = Route.useSearch()

  return (
    <FilterForm
      key={`${search.minPrice}-${search.maxPrice}-${search.propertyTypes.join()}-${search.amenities.join()}-${search.verified}`}
      from={search.from}
      defaultMinPrice={search.minPrice}
      defaultMaxPrice={search.maxPrice}
      defaultPropertyTypes={search.propertyTypes}
      defaultAmenities={search.amenities}
      defaultVerified={search.verified}
    />
  )
}

function FilterForm({
  from,
  defaultMinPrice,
  defaultMaxPrice,
  defaultPropertyTypes,
  defaultAmenities,
  defaultVerified,
}: {
  from?: string
  defaultMinPrice?: number
  defaultMaxPrice?: number
  defaultPropertyTypes: string[]
  defaultAmenities: string[]
  defaultVerified: boolean
}) {
  const navigate = useNavigate()

  const form = useForm({
    defaultValues: {
      priceRange: [defaultMinPrice ?? 2000, defaultMaxPrice ?? 10000],
      customMin: defaultMinPrice !== undefined ? String(defaultMinPrice) : '',
      customMax: defaultMaxPrice !== undefined ? String(defaultMaxPrice) : '',
      propertyTypes: defaultPropertyTypes,
      amenities: defaultAmenities,
      verified: defaultVerified,
    } as FilterSchema,
    validators: { onDynamic: filterSchema },
    validationLogic: revalidateLogic(),
    onSubmit: async ({ value }) => {
      const minPrice =
        value.customMin !== '' ? Number(value.customMin) : value.priceRange[0]
      const maxPrice =
        value.customMax !== '' ? Number(value.customMax) : value.priceRange[1]
      await navigate({
        to: '/search',
        search: (prev) => ({
          ...prev,
          minPrice,
          maxPrice,
          propertyTypes: value.propertyTypes,
          amenities: value.amenities,
          verified: value.verified,
        }),
      })
    },
  })

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col gap-y-4 overflow-y-auto border-r p-6">
      <div className="flex items-center gap-x-0.5">
        <Button variant="ghost" size="icon" asChild>
          <Link to={from ?? '/home'}>
            <ArrowLeftIcon className="size-5" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold">Search</h1>
      </div>
      {/* Price range */}
      <form.Subscribe
        selector={(s) => s.values.customMin !== '' || s.values.customMax !== ''}
      >
        {(hasCustom) => (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Price Range</p>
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

            <form.Field name="priceRange">
              {(field) => (
                <>
                  <div className="text-muted-foreground flex items-center justify-between text-sm">
                    <span>₱{field.state.value[0]?.toLocaleString()}</span>
                    <span>₱{field.state.value[1]?.toLocaleString()}</span>
                  </div>
                  <Slider
                    min={0}
                    max={20000}
                    step={500}
                    value={field.state.value}
                    onValueChange={field.handleChange}
                    disabled={hasCustom}
                  />
                </>
              )}
            </form.Field>

            <div className="flex items-center gap-x-2">
              <form.Field name="customMin">
                {(field) => (
                  <Input
                    type="number"
                    placeholder="Min"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (['e', 'E', '+', '-', '.'].includes(e.key))
                        e.preventDefault()
                    }}
                  />
                )}
              </form.Field>
              <span className="text-muted-foreground">–</span>
              <form.Field name="customMax">
                {(field) => (
                  <Input
                    type="number"
                    placeholder="Max"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (['e', 'E', '+', '-', '.'].includes(e.key))
                        e.preventDefault()
                    }}
                  />
                )}
              </form.Field>
            </div>
          </div>
        )}
      </form.Subscribe>

      {/* Verified */}
      <form.Field name="verified">
        {(field) => (
          <div className="flex items-center gap-x-2">
            <Checkbox
              id="verified"
              checked={field.state.value}
              onCheckedChange={(checked) =>
                field.handleChange(checked === true)
              }
            />
            <Label htmlFor="verified" className="cursor-pointer font-normal">
              Verified only
            </Label>
          </div>
        )}
      </form.Field>

      {/* Property types */}
      <form.Field name="propertyTypes">
        {(field) => (
          <div className="space-y-3">
            <p className="text-sm font-medium">Property Type</p>
            <div className="flex flex-wrap gap-2">
              {propertyTypes.map(({ value, label }) => (
                <div key={value} className="flex items-center gap-x-2">
                  <Checkbox
                    id={`type-${value}`}
                    checked={field.state.value.includes(value)}
                    onCheckedChange={() => {
                      const next = field.state.value.includes(value)
                        ? field.state.value.filter((t) => t !== value)
                        : [...field.state.value, value]
                      field.handleChange(next)
                    }}
                  />
                  <Label
                    htmlFor={`type-${value}`}
                    className="cursor-pointer font-normal"
                  >
                    {label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}
      </form.Field>

      {/* Amenities */}
      <form.Field name="amenities">
        {(field) => (
          <div className="space-y-3">
            <p className="text-sm font-medium">Amenities</p>
            <div className="flex flex-wrap gap-2">
              {amenities
                .filter((a) => a.name !== 'verified')
                .map(({ name, label }) => (
                  <div key={name} className="flex items-center gap-x-2">
                    <Checkbox
                      id={`amenity-${name}`}
                      checked={field.state.value.includes(name)}
                      onCheckedChange={() => {
                        const next = field.state.value.includes(name)
                          ? field.state.value.filter((a) => a !== name)
                          : [...field.state.value, name]
                        field.handleChange(next)
                      }}
                    />
                    <Label
                      htmlFor={`amenity-${name}`}
                      className="cursor-pointer font-normal"
                    >
                      {label}
                    </Label>
                  </div>
                ))}
            </div>
          </div>
        )}
      </form.Field>

      {/* Apply */}
      <form.Subscribe selector={(s) => s.isDirty}>
        {(isDirty) => (
          <Button
            className="w-full"
            disabled={!isDirty}
            onClick={() => form.handleSubmit()}
          >
            <SearchIcon data-icon="inline-start" />
            Apply Filters
          </Button>
        )}
      </form.Subscribe>
    </aside>
  )
}
