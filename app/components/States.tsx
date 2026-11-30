// Loading and error states for the wallet (empty and no-delay states live in Wallet and OwedBanner).
import { AlertTriangleIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/feedback/empty-state";

/** Skeleton of the wallet while journeys are checked against rail data. */
export function WalletLoading({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">Checking how late each train arrived…</span>
      <div className="h-6 w-40 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      <ul className="grid gap-3 md:grid-cols-2" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="space-y-3 rounded-xl border bg-card p-4">
            <div className="h-3 w-32 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            <div className="h-5 w-56 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            <div className="h-3 w-24 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            <div className="flex justify-between border-t pt-3">
              <div className="h-6 w-16 animate-pulse rounded bg-muted motion-reduce:animate-none" />
              <div className="h-8 w-24 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A pasted email we couldn't read as a ticket. */
export function TicketParseError({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  return (
    <Empty role="alert" className="rounded-xl border border-destructive/40 bg-destructive-soft/40 py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <AlertTriangleIcon />
        </EmptyMedia>
        <EmptyTitle>We couldn't read that ticket</EmptyTitle>
        <EmptyDescription>
          {message ?? "Paste the whole e-ticket email, including the booking reference, stations, times and price."}
        </EmptyDescription>
      </EmptyHeader>
      {onRetry && (
        <EmptyContent>
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
