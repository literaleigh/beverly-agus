import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  flexRender,
} from "@tanstack/react-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useCustomer } from "autumn-js/react";
import { ChevronLeftIcon, CircleFadingArrowUpIcon, HomeIcon } from "lucide-react";
import { clientEnv } from "@/env/client";
import { cn } from "@/lib/utils";
import { propertyTypes } from "@/lib/listing-filters";
import { listingKeys } from "@/data/listings.functions";
import {
  submitListingVerificationMutationOptions,
  listingVerifyDataQueryOptions,
  reapplyListingVerificationMutationOptions,
  verificationKeys,
} from "@/data/listing-verification.functions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { VerificationStatus } from "@/db/types";

type Verification = {
  id: string;
  status: VerificationStatus;
  notes: string | null;
  createdAt: Date;
  expiresAt: Date;
};

export const Route = createFileRoute("/host/listings/$slug/verify")({
  loader: ({ context: { queryClient }, params: { slug } }) =>
    queryClient.ensureQueryData(listingVerifyDataQueryOptions(slug)),
  component: RouteComponent,
});

const statusVariantMap: Record<
  VerificationStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  verified: "default",
  needs_revision: "secondary",
  revoked: "outline",
};

const statusDotMap: Record<VerificationStatus | "unverified", string> = {
  pending: "bg-yellow-400",
  verified: "bg-green-400",
  needs_revision: "bg-yellow-400",
  revoked: "bg-muted-foreground",
  unverified: "bg-muted-foreground",
};

const propertyTypeLabelMap = Object.fromEntries(
  propertyTypes.map(({ value, label }) => [value, label]),
) as Record<string, string>;

const statusLabelMap: Record<VerificationStatus, string> = {
  pending: "Pending",
  verified: "Verified",
  needs_revision: "Needs Revision",
  revoked: "Revoked",
};

const columns: ColumnDef<Verification>[] = [
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue<VerificationStatus>("status");
      return <Badge variant={statusVariantMap[status]}>{statusLabelMap[status]}</Badge>;
    },
  },
  {
    accessorKey: "createdAt",
    header: "Submitted",
    cell: ({ row }) => new Date(row.getValue<Date>("createdAt")).toLocaleDateString(),
  },
  {
    accessorKey: "expiresAt",
    header: "Expires",
    cell: ({ row }) => new Date(row.getValue<Date>("expiresAt")).toLocaleDateString(),
  },
  {
    id: "notes",
    header: "Notes",
    cell: ({ row }) => {
      const notes = row.original.notes;
      if (!notes) return <span className="text-muted-foreground">—</span>;
      return (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm">
              View
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reviewer Notes</DialogTitle>
            </DialogHeader>
            <p className="text-sm">{notes}</p>
          </DialogContent>
        </Dialog>
      );
    },
  },
];

function VerificationHistoryTable({ verifications }: { verifications: Verification[] }) {
  const table = useReactTable({
    data: verifications,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  });

  const pageCount = table.getPageCount();
  const currentPage = table.getState().pagination.pageIndex;

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="text-muted-foreground h-24 text-center"
              >
                No verification history.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        {pageCount > 1 && (
          <TableFooter>
            <TableRow>
              <TableCell colSpan={columns.length}>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => table.previousPage()}
                        aria-disabled={!table.getCanPreviousPage()}
                        className={
                          !table.getCanPreviousPage()
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>
                    {Array.from({ length: pageCount }, (_, i) => (
                      <PaginationItem key={i}>
                        <PaginationLink
                          isActive={i === currentPage}
                          onClick={() => table.setPageIndex(i)}
                          className="cursor-pointer"
                        >
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => table.nextPage()}
                        aria-disabled={!table.getCanNextPage()}
                        className={
                          !table.getCanNextPage()
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </TableCell>
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </div>
  );
}

function RouteComponent() {
  const { slug } = Route.useParams();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { attach, check } = useCustomer();
  const [isAttaching, setIsAttaching] = useState(false);

  const { data: listing } = useSuspenseQuery(listingVerifyDataQueryOptions(slug));
  const verifyMutation = useMutation(submitListingVerificationMutationOptions());
  const reapplyMutation = useMutation(reapplyListingVerificationMutationOptions());

  const verifications = listing?.verifications ?? [];
  const latestVerification = verifications.at(0) ?? null;
  const latestStatus = latestVerification?.status ?? null;
  const canRequestVerification = latestStatus === null || latestStatus === "revoked";

  const {
    data: { allowed, customer_id },
  } = check({ featureId: "verification_submission" });
  const isPaid = allowed && !!customer_id;

  // Post-Stripe redirect: paid but not yet submitted → auto-submit
  useEffect(() => {
    if (!isPaid || !canRequestVerification || !listing) return;
    verifyMutation.mutate(listing.id, {
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: listingKeys.one({ slug }),
        });
        await queryClient.invalidateQueries({
          queryKey: verificationKeys.verifyData(slug),
        });
        toast.success("Verification request submitted");
      },
      onError: (err) => {
        toast.error(err.message || "Failed to submit verification");
      },
    });
  }, [isPaid]);

  const handleVerify = async () => {
    if (!listing) return;
    const successUrl =
      clientEnv.VITE_BETTER_AUTH_URL +
      router.buildLocation({
        to: "/host/listings/$slug/verify",
        params: { slug },
      }).href;
    setIsAttaching(true);
    try {
      await attach({ productId: "verification_fee", successUrl });
      // Only reaches here if card on file (no redirect)
      await verifyMutation.mutateAsync(listing.id);
      await queryClient.invalidateQueries({
        queryKey: listingKeys.one({ slug }),
      });
      await queryClient.invalidateQueries({
        queryKey: listingVerifyDataQueryOptions(slug).queryKey,
      });
      toast.success("Verification request submitted");
      navigate({ to: ".." });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to submit verification";
      toast.error(message);
    } finally {
      setIsAttaching(false);
    }
  };

  if (!listing) {
    return (
      <div className="px-4 py-4 md:py-6 lg:px-6">
        <p className="text-muted-foreground">Listing not found.</p>
      </div>
    );
  }

  const isProcessing = isPaid && canRequestVerification && verifyMutation.isPending;

  return (
    <div className="flex flex-col w-full gap-y-6 px-4 py-4 pb-20 md:py-6 lg:px-6">
      <div className="flex items-center gap-x-3">
        <Button asChild variant="outline" >
          <Route.Link to="..">
            <ChevronLeftIcon />
            Back
          </Route.Link>
        </Button>
        <h1 className="text-2xl font-semibold">Verify Listing</h1>
      </div>
      <Card className="overflow-hidden">
        <CardContent className="flex flex-col sm:flex-row ">
          <div className="bg-muted aspect-square overflow-hidden sm:w-64 sm:shrink-0">
            {listing.images?.at(0) ? (
              <img
                src={listing.images.at(0)}
                alt={listing.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <HomeIcon className="text-muted-foreground size-10" />
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-y-4 p-6">
            <h2 className="text-xl font-semibold">{listing.name}</h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">Address</p>
                <p className="font-medium">{listing.address}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Property Type</p>
                <p className="font-medium">
                  {propertyTypeLabelMap[listing.propertyType] ?? listing.propertyType}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <div className="flex items-center gap-x-1.5">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      statusDotMap[latestStatus ?? "unverified"],
                    )}
                  />
                  <p className="font-medium">
                    {latestStatus ? statusLabelMap[latestStatus] : "Unverified"}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-auto pt-2 space-y-1.5">
              {isProcessing ? (
                <p className="text-muted-foreground text-sm">Processing verification...</p>
              ) : canRequestVerification ? (
                <>
                  <Button onClick={handleVerify} disabled={isAttaching || verifyMutation.isPending}>
                    <CircleFadingArrowUpIcon />
                    {isAttaching || verifyMutation.isPending ? "Processing..." : "Start Verification"}
                  </Button>
                  <p className="text-muted-foreground text-xs">
                    Use <span className="font-mono font-medium text-foreground">BEVERIFIED</span> to get 75% off your first purchase.
                  </p>
                </>
              ) : latestStatus === "needs_revision" ? (
                <div className="space-y-2">
                  {latestVerification?.notes && (
                    <div className="rounded-md border p-3 text-sm space-y-1">
                      <p className="font-medium">Reviewer notes</p>
                      <p className="text-muted-foreground">{latestVerification.notes}</p>
                    </div>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button disabled={reapplyMutation.isPending}>
                        <CircleFadingArrowUpIcon />
                        {reapplyMutation.isPending ? "Submitting..." : "Reapply"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Reapplication</AlertDialogTitle>
                        <AlertDialogDescription>
                          Please confirm that you have updated your listing based on the reviewer's feedback before reapplying. Resubmitting without addressing the issues may result in another rejection.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            if (!latestVerification) return;
                            reapplyMutation.mutate(latestVerification.id, {
                              onSuccess: async () => {
                                await queryClient.invalidateQueries({
                                  queryKey: verificationKeys.verifyData(slug),
                                });
                                toast.success("Reapplication submitted");
                              },
                              onError: (err) => {
                                toast.error(err.message || "Failed to reapply");
                              },
                            });
                          }}
                        >
                          Yes, I've made the changes
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ) : latestStatus === "pending" ? (
                <p className="text-muted-foreground text-sm">
                  Your listing is under review. We'll notify you once it's verified.
                </p>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Verification History</h2>
        <VerificationHistoryTable verifications={verifications} />
      </div>
    </div>
  );
}
