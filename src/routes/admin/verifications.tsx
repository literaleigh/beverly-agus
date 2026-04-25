import { createFileRoute } from '@tanstack/react-router'
import {
  useMutation,
  useSuspenseQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useState } from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { ShieldCheckIcon } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
import { propertyTypes } from '@/lib/listing-filters'
import type { VerificationStatus } from '@/db/types'
import {
  allListingVerificationsQueryOptions,
  approveListingVerificationMutationOptions,
  rejectListingVerificationMutationOptions,
  verificationKeys,
} from '@/data/listing-verification.functions'

const propertyTypeLabelMap = Object.fromEntries(
  propertyTypes.map(({ value, label }) => [value, label]),
) as Record<string, string>

const statusVariantMap: Record<
  VerificationStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  pending: 'secondary',
  verified: 'default',
  needs_revision: 'secondary',
  revoked: 'outline',
}

const statusLabelMap: Record<VerificationStatus, string> = {
  pending: 'Pending',
  verified: 'Verified',
  needs_revision: 'Needs Revision',
  revoked: 'Revoked',
}

export const Route = createFileRoute('/admin/verifications')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(allListingVerificationsQueryOptions()),
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <SiteHeader title="Verifications" />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <VerificationsTable />
      </div>
    </>
  )
}

function VerificationsTable() {
  const queryClient = useQueryClient()
  const { data } = useSuspenseQuery(allListingVerificationsQueryOptions())

  type Row = (typeof data)[number]

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: verificationKeys.admin() })

  const approveMutation = useMutation({
    ...approveListingVerificationMutationOptions(),
    onSuccess: invalidate,
  })

  const rejectMutation = useMutation({
    ...rejectListingVerificationMutationOptions(),
    onSuccess: invalidate,
  })

  const columns: ColumnDef<Row>[] = [
    {
      accessorKey: 'listing.name',
      header: 'Listing',
      cell: ({ row }) => row.original.listing.name,
    },
    {
      accessorKey: 'listing.address',
      header: 'Address',
      cell: ({ row }) => (
        <span className="block max-w-48 truncate">
          {row.original.listing.address}
        </span>
      ),
    },
    {
      accessorKey: 'listing.propertyType',
      header: 'Type',
      cell: ({ row }) =>
        propertyTypeLabelMap[row.original.listing.propertyType] ??
        row.original.listing.propertyType,
    },
    {
      accessorKey: 'listing.host.name',
      header: 'Host',
      cell: ({ row }) => {
        const host = row.original.listing.host
        return (
          <div>
            <p>{host.name}</p>
            <p className="text-muted-foreground text-xs">{host.email}</p>
          </div>
        )
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <Badge variant={statusVariantMap[status]}>
            {statusLabelMap[status]}
          </Badge>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Submitted',
      cell: ({ row }) =>
        format(new Date(row.original.createdAt), 'MMM d, yyyy'),
    },
    {
      accessorKey: 'expiresAt',
      header: 'Expires',
      cell: ({ row }) =>
        format(new Date(row.original.expiresAt), 'MMM d, yyyy'),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        if (row.original.status !== 'pending') return null
        return (
          <ActionButtons
            onApprove={() => approveMutation.mutate(row.original.id)}
            onReject={(notes) =>
              rejectMutation.mutate({ id: row.original.id, notes })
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
            <ShieldCheckIcon />
          </EmptyMedia>
          <EmptyTitle>No verifications</EmptyTitle>
          <EmptyDescription>
            Listing verification requests will appear here once submitted.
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

function ActionButtons({
  onApprove,
  onReject,
}: {
  onApprove: () => void
  onReject: (notes: string) => void
}) {
  const [notes, setNotes] = useState('')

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
            <AlertDialogTitle>Approve Verification</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the listing as verified.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => onApprove()}>
              Approve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button size="sm" variant="destructive">
            Needs Revision
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Request Revision</AlertDialogTitle>
            <AlertDialogDescription>
              Provide feedback for the host. They will see this and can reapply after making changes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe what the host needs to fix..."
            rows={3}
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setNotes('')}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                onReject(notes)
                setNotes('')
              }}
            >
              Request Revision
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
