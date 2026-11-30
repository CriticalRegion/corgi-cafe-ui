// BarList — adapted from Tremor Raw BarList (Apache-2.0, https://github.com/tremorlabs/tremor,
// src/components/BarList/BarList.tsx). Changes: semantic ul/li list, bars on chart tokens, value
// column that always stays readable, links and buttons as real focusable elements, growth-in
// transition that respects reduced motion, empty and loading states, optional share-of-total.
import * as React from "react";
import { cn } from "@/lib/utils";

export interface BarListItem {
  name: string;
  value: number;
  /** Renders the name as a link. */
  href?: string;
  /** Optional small text under the name, e.g. a domain or owner. */
  detail?: string;
  /** Bar colour override, any CSS colour. */
  color?: string;
}

export interface BarListProps extends Omit<React.ComponentProps<"ul">, "children"> {
  data: BarListItem[];
  valueFormatter?: (value: number) => string;
  /** Makes each row a button. Receives the clicked item. */
  onItemSelect?: (item: BarListItem) => void;
  sortOrder?: "ascending" | "descending" | "none";
  /** Show each row's share of the total as a muted percentage. */
  showShare?: boolean;
  /** Accessible name for the list, e.g. "Top pages by visitors". */
  label: string;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
}

export function BarList({
  data,
  valueFormatter = (v) => v.toLocaleString(),
  onItemSelect,
  sortOrder = "descending",
  showShare = false,
  label,
  loading = false,
  emptyMessage = "No data yet",
  className,
  ...props
}: BarListProps) {
  const rows = React.useMemo(() => {
    if (sortOrder === "none") return data;
    return [...data].sort((a, b) => (sortOrder === "ascending" ? a.value - b.value : b.value - a.value));
  }, [data, sortOrder]);

  const max = Math.max(...rows.map((r) => r.value), 0);
  const total = rows.reduce((s, r) => s + r.value, 0);

  // Bars grow from 0 on first paint (CSS transition, disabled under reduced motion).
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  if (loading) {
    return (
      <ul aria-label={label} aria-busy className={cn("grid gap-1.5", className)} {...props}>
        {[92, 71, 58, 40, 26].map((w, i) => (
          <li key={i} className="h-9 rounded-md bg-muted/60">
            <div style={{ width: `${w}%` }} className="h-full animate-pulse-soft rounded-md bg-muted motion-reduce:animate-none" />
          </li>
        ))}
      </ul>
    );
  }

  if (rows.length === 0) {
    return (
      <p className={cn("rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground", className)}>
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul aria-label={label} className={cn("grid gap-1.5", className)} {...props}>
      {rows.map((item) => {
        const width = item.value === 0 || max === 0 ? 0 : Math.max((item.value / max) * 100, 2);
        const interactive = Boolean(onItemSelect);
        const inner = (
          <>
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 rounded-md bg-(--bar) opacity-20 transition-[width,opacity] duration-700 ease-emphasized group-hover/row:opacity-30 motion-reduce:transition-none"
              style={{ width: mounted ? `${width}%` : "0%" }}
            />
            <span aria-hidden className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-(--bar)" />
            <span className="relative z-10 flex min-w-0 flex-1 flex-col text-left">
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="truncate rounded-sm text-sm text-foreground outline-none hover:underline hover:underline-offset-2 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {item.name}
                </a>
              ) : (
                <span className="truncate text-sm text-foreground">{item.name}</span>
              )}
              {item.detail && <span className="truncate text-xs text-muted-foreground">{item.detail}</span>}
            </span>
            <span className="relative z-10 flex shrink-0 items-baseline gap-2 text-sm tabular-nums">
              {showShare && total > 0 && <span className="text-xs text-muted-foreground">{((item.value / total) * 100).toFixed(0)}%</span>}
              <span className="font-medium text-foreground">{valueFormatter(item.value)}</span>
            </span>
          </>
        );
        const base =
          "group/row relative flex min-h-9 w-full items-center gap-3 overflow-hidden rounded-md py-1 pl-3 pr-3";
        return (
          <li key={item.name} style={{ "--bar": item.color ?? "var(--chart-1)" } as React.CSSProperties}>
            {interactive ? (
              <button
                type="button"
                onClick={() => onItemSelect?.(item)}
                className={cn(base, "cursor-pointer outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}
              >
                {inner}
              </button>
            ) : (
              <div className={base}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
