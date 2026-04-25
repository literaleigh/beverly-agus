import { createFileRoute } from '@tanstack/react-router'
import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTheme } from '@/lib/use-theme'
import type { Theme } from '@/lib/use-theme'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Item, ItemContent } from '@/components/ui/item'

export const Route = createFileRoute('/_app/profile/appearance')({
  component: RouteComponent,
})

type ThemeOption = {
  value: Theme
  label: string
  icon: LucideIcon
}

const themes: ThemeOption[] = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
  { value: 'auto', label: 'System', icon: MonitorIcon },
]

function RouteComponent() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="flex-1 space-y-4 px-6 py-6">
      <h2 className="text-xl font-medium">Appearance</h2>
      <Item variant="muted">
        <ItemContent className="max-w-full gap-0">
          <Field orientation="horizontal">
            <span className="flex-1">
              <FieldLabel>Theme</FieldLabel>
              <FieldDescription>Change the app's theme</FieldDescription>
            </span>
            <Select
              value={theme ?? 'auto'}
              onValueChange={(v) => setTheme(v as Theme)}
            >
              <SelectTrigger className="w-36">
                <SelectValue>
                  {(() => {
                    const t = themes.find((t) => t.value === (theme ?? 'auto'))
                    if (!t) return null
                    return (
                      <span className="flex items-center gap-2">
                        <t.icon className="size-4" />
                        {t.label}
                      </span>
                    )
                  })()}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                {themes.map(({ value, label, icon: Icon }) => (
                  <SelectItem key={value} value={value}>
                    <Icon className="size-4" />
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </ItemContent>
      </Item>
    </div>
  )
}
