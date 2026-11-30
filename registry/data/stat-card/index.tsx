// StatCard — inspired by Tremor Blocks KPI cards (MIT, https://blocks.tremor.so/blocks/kpi-cards).
// Original implementation: label, big tabular value, a delta chip that says up or down in words
// as well as colour, the comparison period, an optional trend slot and a loading skeleton.
import * as React from "react";
import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StatCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What is measured: "Monthly recurring revenue". */
  label: string;
  /** Pre-formatted headline value: "$68,420". */
  value: string;
  /** Change versus the comparison period, as a signed percentage or amount: 12.4 means +12.4. */
  delta?: number;
  /** Format for the delta text. Defaults to a signed percentage with one decimal. */
  deltaFormatter?: (delta: number) => string;
  /** Set when a rise is bad (churn, latency, cost) so up is red and down is green. */
  invert?: boolean;
  /** Comparison context: "vs 27 Oct to 2 Nov". */
  comparison?: string;
  /** Right-hand or lower slot for a sparkline or mini chart. */
  trend?: React.ReactNode;
  /** One line of context under the value: "Target $75,000 by 31 Dec". */
  footnote?: React.ReactNode;
  /** Small icon or element at the top right. */
  icon?: React.ReactNode;
  loading?: boolean;
}

const pct = (d: number) => `${d > 0 ? "+" : d < 0 ? "-" : ""}${Math.abs(d).toFixed(1)}%`;

export function StatCard({
  label,
  value,
  delta,
  deltaFormatter = pct,
  invert = false,
  comparison,
  trend,
  footnote,
  icon,
  loading = false,
  className,
  ...props
}: StatCardProps) {
  const direction = delta === undefined || delta === 0 ? "flat" : delta > 0 ? "up" : "down";
  const good = direction === "flat" ? null : (direction === "up") !== invert;
  const DeltaIcon = direction === "up" ? ArrowUpRightIcon : direction === "down" ? ArrowDownRightIcon : ArrowRightIcon;

  return (
    <div
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-raised", className)}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {icon && <span aria-hidden className="text-muted-foreground [&_svg]:size-4">{icon}</span>}
      </div>

      {loading ? (
        <div role="status" aria-label={`Loading ${label}`} className="grid gap-2">
          <div className="h-8 w-32 animate-pulse-soft rounded-md bg-muted motion-reduce:animate-none" />
          <div className="h-4 w-40 animate-pulse-soft rounded-sm bg-muted motion-reduce:animate-none" />
        </div>
      ) : (
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="font-display text-3xl font-semibold leading-none tracking-tight tabular-nums text-foreground">{value}</p>
            {(delta !== undefined || comparison) && (
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                {delta !== undefined && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium tabular-nums",
                      good === null && "bg-muted text-muted-foreground",
                      good === true && "bg-success-soft text-success",
                      good === false && "bg-destructive-soft text-destructive",
                    )}
                  >
                    <DeltaIcon aria-hidden className="size-3" />
                    <span className="sr-only">{direction === "flat" ? "Unchanged" : direction === "up" ? "Up" : "Down"} </span>
                    {deltaFormatter(delta)}
                  </span>
                )}
                {comparison && <span className="text-muted-foreground">{comparison}</span>}
              </p>
            )}
          </div>
          {trend && <div className="shrink-0">{trend}</div>}
        </div>
      )}

      {footnote && !loading && <p className="border-t border-border pt-3 text-xs text-muted-foreground">{footnote}</p>}
    </div>
  );
}
