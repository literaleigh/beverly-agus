import { SiteHeader } from '@/components/site-header'
import { renderMarkdown } from '@/lib/markdown'
import raw from '@/content/host-help.md?raw'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/host/get-help')({
  loader: async () => renderMarkdown(raw),
  component: RouteComponent,
})

function RouteComponent() {
  const { markup, headings } = Route.useLoaderData()

  return (
    <>
      <SiteHeader title="Get Help" />
      <div className="@container/help flex flex-1 flex-col px-4 py-6 lg:px-6">
        <div className="flex gap-8">
          <div
            className="prose dark:prose-invert mx-auto w-full"
            dangerouslySetInnerHTML={{ __html: markup }}
          />
          {headings.length > 0 && (
            <aside className="hidden shrink-0 @xl/help:block">
              <div className="sticky top-6">
                <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                  On this page
                </p>
                <ul className="space-y-1">
                  {headings.map((h) => (
                    <li
                      key={h.id}
                      style={{ paddingLeft: `${(h.level - 1) * 12}px` }}
                    >
                      <a
                        href={`#${h.id}`}
                        className="text-muted-foreground hover:text-foreground truncate text-sm"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </div>
    </>
  )
}
