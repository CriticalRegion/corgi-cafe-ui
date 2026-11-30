// Last updated / data freshness: original work for this registry (Hack Design).
// A relative "Updated 3 min ago" that ticks quietly, turns to a stale warning after a threshold and
// offers a refresh. Announces only the change to stale and the completed refresh.
import * as React from "react";
import { ClockAlertIcon, RefreshCwIcon, ClockIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "just now", "42 seconds ago", "3 minutes ago", "2 hours ago", else a short date. */
function formatAge(ms: number, at: Date): string {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 10) return "just now";
  if (s < 60) return rtf.format(-s, "second");
  if (s < 3600) return rtf.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), "hour");
  return at.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Re-renders every `intervalMs` (default 15 s) so relative times stay honest. Pass `frozen` to stop. */
function useNow(intervalMs = 15_000, frozen?: number): number {
  const [now, setNow] = React.useState(() => frozen ?? Date.now());
  React.useEffect(() => {
    if (frozen !== undefined) return;
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, frozen]);
  return frozen ?? now;
}

type LastUpdatedProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** When the data was last confirmed fresh. */
  updatedAt: Date | number;
  /** Older than this (ms) counts as stale. Default 5 minutes. */
  staleAfter?: number;
  /** Shows a refresh button. */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Replace the clock, for demos and tests. */
  now?: number;
  /** Text before the time. Default "Updated". */
  label?: string;
};

function LastUpdated({ updatedAt, staleAfter = 5 * 60_000, onRefresh, refreshing = false, now: nowProp, label = "Updated", className, ...props }: LastUpdatedProps) {
  const now = useNow(15_000, nowProp);
  const at = new Date(updatedAt);
  const age = now - at.getTime();
  const stale = age > staleAfter;
  const exact = at.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  // Only announce transitions, never the ticking text.
  const [spoken, setSpoken] = React.useState("");
  const wasStale = React.useRef(stale);
  const wasRefreshing = React.useRef(refreshing);
  React.useEffect(() => {
    if (stale && !wasStale.current) setSpoken("Data may be out of date.");
    else if (!stale && wasStale.current) setSpoken("Data is up to date.");
    else if (!refreshing && wasRefreshing.current) setSpoken("Data refreshed.");
    wasStale.current = stale;
    wasRefreshing.current = refreshing;
  }, [stale, refreshing]);

  const Icon = stale ? ClockAlertIcon : ClockIcon;
  return (
    <div
      data-slot="last-updated"
      data-stale={stale || undefined}
      className={cn(
        "inline-flex items-center gap-2 rounded-md text-xs",
        stale ? "text-warning" : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span>
        <time dateTime={at.toISOString()} title={exact}>
          {label} {formatAge(age, at)}
        </time>
        {stale && <span className="font-medium">, may be out of date</span>}
      </span>
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          aria-label={refreshing ? "Refreshing" : "Refresh data"}
          className={cn(
            "-my-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none transition-colors duration-150 ease-standard",
            "hover:bg-foreground/10 hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-progress",
          )}
        >
          <RefreshCwIcon className={cn("size-3.5", refreshing && "animate-spin motion-reduce:animate-none")} aria-hidden />
        </button>
      )}
      <span role="status" className="sr-only">
        {spoken}
      </span>
    </div>
  );
}

export { LastUpdated, useNow, formatAge };
