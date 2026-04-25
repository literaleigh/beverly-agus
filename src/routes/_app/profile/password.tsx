import { createFileRoute } from '@tanstack/react-router'
import { Item, ItemContent } from '@/components/ui/item'
import { Field, FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/_app/profile/password')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="flex-1 space-y-4 px-6 py-6">
      <h2 className="text-xl font-medium">Change Password</h2>
      <Item variant="muted">
        <ItemContent className="gap-0">
          <FieldSet>
            <FieldGroup className="max-w-80">
              <Field>
                <FieldLabel htmlFor="old-password">Old Password</FieldLabel>
                <Input
                  id="old-password"
                  type="password"
                  autoComplete="new-password"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-password">New Password</FieldLabel>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="confirm-password">
                  Confirm Password
                </FieldLabel>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                />
              </Field>
              <Field orientation="responsive" className="mt-4">
                <Button type="submit" size="lg">
                  Change Password
                </Button>
                <Button
                  variant="link"
                  className="justify-self-start!"
                  type="button"
                  size="xs"
                >
                  Forgot Password?
                </Button>
              </Field>
            </FieldGroup>
          </FieldSet>
        </ItemContent>
      </Item>
    </div>
  )
}
