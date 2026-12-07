import { AlertCircle, Inbox, RotateCcw } from "lucide-react";
import SystemCard from "./SystemCard.jsx";

const directoryRootStyle = {
  flex: "1 1 auto",
  display: "flex",
  flexDirection: "column",
  width: "100%",
  minHeight: 0,
  overflow: "hidden",
  boxSizing: "border-box",
};

const scrollAreaStyle = {
  flex: "1 1 auto",
  minHeight: 0,
  width: "min(calc(100% - 48px), var(--content-max, 1180px))",
  marginInline: "auto",
  overflowY: "auto",
  overflowX: "hidden",
  padding: "8px 4px 24px",
  boxSizing: "border-box",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
  gap: "20px",
  width: "100%",
  alignItems: "stretch",
};

const skeletonCardStyle = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  width: "100%",
  height: "100%",
  minHeight: "190px",
  borderRadius: "var(--radius-md, 20px)",
  border: "2px solid rgba(234, 236, 241)",
  backgroundColor: "var(--color-bg, #ffffff)",
  padding: "17px",
  boxSizing: "border-box",
};

function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-muted ${className}`}
    />
  );
}

function SystemCardSkeleton() {
  return (
    <div aria-hidden="true" style={skeletonCardStyle}>
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-md" />
        </div>

        <div className="space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
        <Skeleton className="h-3.5 w-14" />
        <Skeleton className="h-3.5 w-3.5 rounded-sm" />
      </div>
    </div>
  );
}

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
    <div style={directoryRootStyle}>
      <div style={scrollAreaStyle}>
        {loading && (
          <div
            style={gridStyle}
            aria-busy="true"
            aria-label="Loading systems"
          >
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
            <AlertCircle className="mb-2 h-6 w-6 text-destructive-text" />
            <p className="text-sm font-semibold text-destructive-text">
              Failed to load systems
            </p>
            <p className="mt-1 max-w-md text-xs text-muted-foreground">
              {errorMessage}
            </p>
            {typeof onRetry === "function" && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Try Again</span>
              </button>
            )}
          </div>
        )}

        {!loading && !error && systems.length === 0 && (
          <div
            role="status"
            className="flex flex-col items-center justify-center rounded-xl border border-border bg-muted/50 px-4 py-8 text-center"
          >
            <Inbox className="mb-2 h-6 w-6 text-muted-foreground" />
            <p className="text-sm font-semibold text-foreground">
              No systems available
            </p>
            <p className="mt-1 max-w-md text-xs text-muted-foreground">
              No active systems match the current view or are configured in the gateway yet.
            </p>
          </div>
        )}

        {!loading && !error && systems.length > 0 && (
          <div style={gridStyle}>
            {systems.map((system) => (
              <SystemCard
                key={system.id ?? system.acronym ?? system.name}
                system={system}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}