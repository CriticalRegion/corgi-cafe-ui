// Tracker — adapted from Tremor Raw Tracker (Apache-2.0, https://github.com/tremorlabs/tremor,
// src/components/Tracker/Tracker.tsx). Changes: status tokens (success/warning/destructive/muted)
// instead of raw palette classes, Radix Tooltip that opens on keyboard focus, a roving-tabindex
// strip (arrow keys, Home, End) instead of ninety tab stops, and an sr-only summary.
import * as React from "react";
import { Tooltip } from "radix-ui";
import { cn } from "@/lib/utils";

export type TrackerStatus = "up" | "degraded" | "down" | "unknown";

export interface TrackerBlock {
  status: TrackerStatus;
  /** Shown in the tooltip, e.g. "12 Oct: 100% uptime". */
  label: string;
}

const fill: Record<TrackerStatus, string> = {
  up: "bg-success",
  degraded: "bg-warning",
  down: "bg-destructive",
  unknown: "bg-muted-foreground/25",
};

const statusName: Record<TrackerStatus, string> = {
  up: "operational",
  degraded: "degraded",
  down: "outage",
  unknown: "no data",
};

export interface TrackerProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: TrackerBlock[];
  /** Accessible name, e.g. "api.northwind.example uptime, last 60 days". */
  label: string;
}

export function Tracker({ data, label, className, ...props }: TrackerProps) {
  const [active, setActive] = React.useState(data.length - 1);
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const counts = data.reduce<Record<TrackerStatus, number>>(
    (acc, b) => ({ ...acc, [b.status]: acc[b.status] + 1 }),
    { up: 0, degraded: 0, down: 0, unknown: 0 },
  );

  const move = (to: number) => {
    const next = Math.min(data.length - 1, Math.max(0, to));
    setActive(next);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight") (e.preventDefault(), move(i + 1));
    else if (e.key === "ArrowLeft") (e.preventDefault(), move(i - 1));
    else if (e.key === "Home") (e.preventDefault(), move(0));
    else if (e.key === "End") (e.preventDefault(), move(data.length - 1));
  };

  return (
    <Tooltip.Provider delayDuration={0} skipDelayDuration={300}>
      <div
        role="group"
        aria-label={`${label}. ${counts.up} operational, ${counts.degraded} degraded, ${counts.down} outage, ${counts.unknown} no data. Use arrow keys to read each block.`}
        className={cn("flex h-9 w-full items-stretch gap-[2px]", className)}
        {...props}
      >
        {data.map((block, i) => (
          <Tooltip.Root key={i}>
            <Tooltip.Trigger asChild>
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                tabIndex={i === active ? 0 : -1}
                aria-label={`${block.label}, ${statusName[block.status]}`}
                onFocus={() => setActive(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "min-w-[2px] flex-1 cursor-default rounded-[2px] outline-none transition-opacity duration-150 ease-standard",
                  "hover:opacity-60 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  fill[block.status],
                )}
              />
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="top"
                sideOffset={8}
                className="z-50 rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-overlay"
              >
                <span className="flex items-center gap-1.5">
                  <span aria-hidden className={cn("size-2 rounded-full", fill[block.status])} />
                  {block.label}
                </span>
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        ))}
      </div>
    </Tooltip.Provider>
  );
}
