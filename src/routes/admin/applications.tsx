import { createFileRoute } from '@tanstack/react-router'
import {
  useMutation,
  useSuspenseQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { FileTextIcon } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty'
import type { HostApplication } from '@/db/types'
import type { user } from '@/db/schema/auth'
import {
  allHostApplicationsQueryOptions,
  approveHostApplicationMutationOptions,
  getImageUrlFn,
  hostApplicationKeys,
  rejectHostApplicationMutationOptions,
} from '@/data/host-application.functions'

type ApplicationRow = HostApplication & {
  user: typeof user.$inferSelect
}

export const Route = createFileRoute('/admin/applications')({
  component: RouteComponent,
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(allHostApplicationsQueryOptions()),
})

function RouteComponent() {
  return (
    <>
      <SiteHeader title="Applications" />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <ApplicationsTable />
      </div>
    </>
  )
}

function ApplicationsTable() {
  const queryClient = useQueryClient()
  const { data } = useSuspenseQuery(allHostApplicationsQueryOptions())

  const approveMutation = useMutation({
    ...approveHostApplicationMutationOptions(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: hostApplicationKeys.all }),
  })

  const rejectMutation = useMutation({
    ...rejectHostApplicationMutationOptions(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: hostApplicationKeys.all }),
  })

  const columns: ColumnDef<ApplicationRow>[] = [
    {
      accessorKey: 'user.name',
      header: 'Name',
      cell: ({ row }) => row.original.user.name,
    },
    {
      accessorKey: 'user.email',
      header: 'Email',
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.user.email}</span>
      ),
    },
    {
      accessorKey: 'user.phone',
      header: 'Phone',
      cell: ({ row }) => row.original.user.phone ?? '—',
    },
    {
      accessorKey: 'user.address',
      header: 'Address',
      cell: ({ row }) => (
        <span className="block max-w-48 truncate">
          {row.original.user.address ?? '—'}
        </span>
      ),
    },
    {
      accessorKey: 'idImageUrl',
      header: 'ID',
      cell: ({ row }) => {
        const key = row.original.idImageKey
        return <IdImageDialog imageKey={key} />
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Submitted',
      cell: ({ row }) =>
        format(new Date(row.original.createdAt), 'MMM d, yyyy'),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <Badge
            variant={
              status === 'approved'
                ? 'secondary'
                : status === 'rejected'
                  ? 'destructive'
                  : 'outline'
            }
          >
            {status}
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        if (row.original.status !== 'pending') return null
        return (
          <ActionButtons
            onApprove={() => approveMutation.mutate(row.original.id)}
            onReject={(reason) =>
              rejectMutation.mutate({ id: row.original.id, reason })
            }
          />
        )
      },
    },
  ]

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  if (data.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileTextIcon />
          </EmptyMedia>
          <EmptyTitle>No applications</EmptyTitle>
          <EmptyDescription>
            Host applications will appear here once submitted.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((hg) => (
          <TableRow key={hg.id}>
            {hg.headers.map((h) => (
              <TableHead key={h.id}>
                {flexRender(h.column.columnDef.header, h.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function IdImageDialog({ imageKey }: { imageKey: string }) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (open && !url) {
      getImageUrlFn({ data: { key: imageKey } }).then((result) =>
        setUrl(result.url),
      )
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <FileTextIcon data-icon="inline-start" />
          View ID
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Government-issued ID</DialogTitle>
          <DialogDescription className="sr-only">
            Applicant's government-issued ID photo
          </DialogDescription>
        </DialogHeader>
        {url ? (
          <img
            src={url}
            alt="Government-issued ID"
            className="w-full rounded-md object-contain"
          />
        ) : (
          <div className="flex h-40 items-center justify-center">
            <span className="text-muted-foreground text-sm">Loading…</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function ActionButtons({
  onApprove,
  onReject,
}: {
  onApprove: () => void
  onReject: (reason: string) => void
}) {
  const [reason, setReason] = useState('')

  return (
    <div className="flex items-center gap-2">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button size="sm" variant="outline">
            Approve
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve Application</AlertDialogTitle>
            <AlertDialogDescription>
              This will grant the applicant host access. Are you sure?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onApprove}>Approve</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button size="sm" variant="destructive">
            Reject
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Application</AlertDialogTitle>
            <AlertDialogDescription>
              Provide a reason for rejection. The applicant will see this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Rejection reason..."
            rows={3}
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setReason('')}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                onReject(reason)
                setReason('')
              }}
            >
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
