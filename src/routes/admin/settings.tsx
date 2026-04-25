import { SiteHeader } from '@/components/site-header'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useTheme } from '@/lib/use-theme'
import type { Theme } from '@/lib/use-theme'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/admin/settings')({
  component: RouteComponent,
})

function RouteComponent() {
  const { theme, setTheme } = useTheme()

  return (
    <>
      <SiteHeader title="Settings" />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6">
        <h2 className="text-lg font-semibold">Appearance</h2>
        <Separator />
        <div className="flex w-full justify-between">
          <div className="flex flex-col gap-1">
            <Label className="text-sm font-medium">Theme</Label>
            <p className="text-muted-foreground text-sm">
              Choose your preferred color scheme.
            </p>
          </div>
          <Select
            value={theme ?? undefined}
            onValueChange={(v) => setTheme(v as Theme)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" align="end" side="bottom">
              <SelectItem value="auto">System</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  )
}
