import { AlertCircle, Inbox, RotateCcw } from "lucide-react";
import SystemCard from "./SystemCard.jsx";

function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-md bg-muted motion-safe:animate-pulse ${className}`}
    />
  );
}

/** Same silhouette as SystemCard: band, body, footer. Keeps the grid from jumping on load. */
function SystemCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
    >
      <div className="flex h-28 flex-col justify-between bg-muted p-4 motion-safe:animate-pulse">
        <div className="flex items-start justify-between">
          <div className="size-10 rounded-lg bg-background/60" />
          <div className="h-6 w-20 rounded-full bg-background/60" />
        </div>
        <div className="h-6 w-16 rounded-md bg-background/60" />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-5/6" />
      </div>

      <div className="mx-4 flex items-center justify-between border-t border-border py-3">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-6 w-14 rounded-full" />
      </div>
    </div>
  );
}

const GRID = "grid w-full grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] items-stretch gap-5";

export default function Directory({
  systems = [],
  loading = false,
  error = null,
  onRetry = null,
}) {
  const errorMessage =
    typeof error === "string" && error.trim()
      ? error.trim()
      : "Unable to load digital systems right now. Please try again.";

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden">
      {/* px/pt padding leaves room for the card's hover lift, shadow, and focus ring */}
      <div className="mx-auto min-h-0 w-[calc(100%-3rem)] max-w-[1180px] flex-1 overflow-x-hidden overflow-y-auto px-2 pt-3 pb-6">
        {loading && (
          <div className={GRID} aria-busy="true" aria-label="Loading systems">
            {Array.from({ length: 6 }).map((_, idx) => (
              <SystemCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-xl border border-destructive-border bg-destructive-soft px-4 py-8 text-center"
          >
            <AlertCircle className="mb-2 size-6 text-destructive-text" />
            <p className="text-sm font-semibold text-destructive-text">Failed to load systems</p>
            <p className="mt-1 max-w-md text-xs text-muted-foreground">{errorMessage}</p>
            {typeof onRetry === "function" && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3.5" />
                Try again
              </button>
            )}
          </div>
        )}

        {!loading && !error && systems.length === 0 && (
          <div
            role="status"
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-muted/50 px-4 py-8 text-center"
          >
            <Inbox className="mb-2 size-6 text-muted-foreground" />
            <p className="text-sm font-semibold text-foreground">No systems available</p>
            <p className="mt-1 max-w-md text-xs text-muted-foreground">
              No active systems match the current view or are configured in the gateway yet.
            </p>
          </div>
        )}

        {!loading && !error && systems.length > 0 && (
          <div className={GRID}>
            {systems.map((system) => (
              <SystemCard key={system.id ?? system.acronym ?? system.name} system={system} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}