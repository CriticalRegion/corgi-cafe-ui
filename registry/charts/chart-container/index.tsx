// ChartContainer — adapted from shadcn/ui chart (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/chart.tsx). Changes: series colours default to the
// chart-1..5 tokens (set as --color-<key> on the wrapper, no injected <style>), tooltip and
// legend re-set on popover/border/shadow-overlay tokens, hardcoded Recharts selectors removed,
// plus ChartFigure: a captioned figure with a "View data" table, loading and empty states.
import * as React from "react";
import * as RechartsPrimitive from "recharts";
import type { TooltipValueType } from "recharts";
import { cn } from "@/lib/utils";

type TooltipNameType = number | string;

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    /** Any CSS colour. Defaults to var(--chart-1..5) by position in the config. */
    color?: string;
  }
>;

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) throw new Error("useChart must be used within a <ChartContainer />");
  return context;
}

/** Colour for a series: explicit config colour, else the chart token at its position. */
export function seriesColor(config: ChartConfig, key: string): string {
  const explicit = config[key]?.color;
  if (explicit) return explicit;
  const index = Math.max(0, Object.keys(config).indexOf(key));
  return `var(--chart-${(index % 5) + 1})`;
}

/**
 * Wraps a Recharts chart. Every config key becomes a CSS variable `--color-<key>` on the wrapper,
 * so series can use `fill="var(--color-revenue)"` and Tailwind can use `bg-(--color-revenue)`.
 */
function ChartContainer({
  className,
  children,
  config,
  style,
  initialDimension = { width: 480, height: 240 },
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig;
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"];
  initialDimension?: { width: number; height: number };
}) {
  const vars: Record<string, string> = {};
  for (const key of Object.keys(config)) vars[`--color-${key}`] = seriesColor(config, key);
  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        style={{ ...vars, ...style }}
        className={cn(
          "flex h-full w-full justify-center text-xs",
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-polar-angle-axis-tick_text]:fill-muted-foreground",
          "[&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden [&_.recharts-wrapper]:outline-hidden",
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted/60 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border",
          className,
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer initialDimension={initialDimension}>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

const ChartTooltip = RechartsPrimitive.Tooltip;

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  valueFormatter,
  color,
  nameKey,
  labelKey,
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> & {
    hideLabel?: boolean;
    hideIndicator?: boolean;
    indicator?: "line" | "dot" | "dashed";
    nameKey?: string;
    labelKey?: string;
    /** Formats each numeric value, e.g. (n) => `$${n.toLocaleString()}`. */
    valueFormatter?: (value: number) => string;
  } & Omit<
    RechartsPrimitive.DefaultTooltipContentProps<TooltipValueType, TooltipNameType>,
    "accessibilityLayer"
  >) {
  const { config } = useChart();

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) return null;
    const [item] = payload;
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`;
    const itemConfig = getPayloadConfigFromPayload(config, item, key);
    const value =
      !labelKey && typeof label === "string" ? (config[label]?.label ?? label) : itemConfig?.label;
    if (labelFormatter) {
      return <div className={cn("font-medium", labelClassName)}>{labelFormatter(value, payload)}</div>;
    }
    if (!value) return null;
    return <div className={cn("font-medium", labelClassName)}>{value}</div>;
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey]);

  if (!active || !payload?.length) return null;

  const nestLabel = payload.length === 1 && indicator !== "dot";

  return (
    <div
      className={cn(
        "grid min-w-36 items-start gap-1.5 rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-overlay",
        className,
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`;
            const itemConfig = getPayloadConfigFromPayload(config, item, key);
            const indicatorColor = color ?? item.payload?.fill ?? item.color;

            return (
              <div
                key={index}
                className={cn("flex w-full flex-wrap items-stretch gap-2", indicator === "dot" && "items-center")}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {!hideIndicator && (
                      <div
                        className={cn("shrink-0 rounded-[2px] border-(--indicator) bg-(--indicator)", {
                          "size-2.5": indicator === "dot",
                          "w-1": indicator === "line",
                          "w-0 border-[1.5px] border-dashed bg-transparent": indicator === "dashed",
                          "my-0.5": nestLabel && indicator === "dashed",
                        })}
                        style={{ "--indicator": indicatorColor } as React.CSSProperties}
                      />
                    )}
                    <div className={cn("flex flex-1 justify-between gap-4 leading-none", nestLabel ? "items-end" : "items-center")}>
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value != null && (
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          {typeof item.value === "number"
                            ? valueFormatter
                              ? valueFormatter(item.value)
                              : item.value.toLocaleString()
                            : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

const ChartLegend = RechartsPrimitive.Legend;

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: React.ComponentProps<"div"> & {
  hideIcon?: boolean;
  nameKey?: string;
} & RechartsPrimitive.DefaultLegendContentProps) {
  const { config } = useChart();
  if (!payload?.length) return null;

  return (
    <ul className={cn("flex flex-wrap items-center justify-center gap-x-4 gap-y-1", verticalAlign === "top" ? "pb-3" : "pt-3", className)}>
      {payload
        .filter((item) => item.type !== "none")
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? "value"}`;
          const itemConfig = getPayloadConfigFromPayload(config, item, key);
          return (
            <li key={index} className="flex items-center gap-1.5 text-muted-foreground">
              {!hideIcon && <span aria-hidden className="size-2 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} />}
              {itemConfig?.label}
            </li>
          );
        })}
    </ul>
  );
}

// Extracts the config entry for a payload item (by dataKey, name or a field on the row).
function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) return undefined;
  const payloadPayload =
    "payload" in payload && typeof payload.payload === "object" && payload.payload !== null
      ? payload.payload
      : undefined;

  let configLabelKey: string = key;
  if (key in payload && typeof payload[key as keyof typeof payload] === "string") {
    configLabelKey = payload[key as keyof typeof payload] as string;
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[key as keyof typeof payloadPayload] as string;
  }
  return configLabelKey in config ? config[configLabelKey] : config[key];
}

/* -------------------------------------------------------------------------------------------- */
/* ChartFigure: caption, summary, accessible data table, loading and empty states               */
/* -------------------------------------------------------------------------------------------- */

export type ChartTableData = {
  /** Column headers, first is the row label (e.g. "Month"). */
  columns: string[];
  rows: (string | number)[][];
};

/**
 * Wraps any chart in a <figure> with a title, a one-sentence text summary (what a screen reader
 * hears instead of the picture), and a native <details> "View data" table of the same numbers.
 */
function ChartFigure({
  title,
  description,
  summary,
  table,
  actions,
  loading = false,
  empty = false,
  emptyMessage = "No data for this period",
  height = 260,
  className,
  children,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Plain-language description of what the chart shows, e.g. "Revenue rose from $41k in May to $68k in October." */
  summary?: string;
  table?: ChartTableData;
  /** Right-aligned slot in the header, e.g. a range select. */
  actions?: React.ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: React.ReactNode;
  /** Height of the plot area in px (or "auto" for content-sized plots such as a donut with legend). Loading and empty states keep the same height. */
  height?: number | "auto";
  className?: string;
  children: React.ReactNode;
}) {
  const id = React.useId();
  const summaryId = `${id}-summary`;
  return (
    <figure
      aria-busy={loading || undefined}
      aria-describedby={summary ? summaryId : undefined}
      className={cn("w-full min-w-0 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-raised", className)}
    >
      {(title || actions) && (
        <figcaption className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && <div className="font-display text-sm font-semibold text-foreground">{title}</div>}
            {description && <div className="mt-0.5 text-sm text-muted-foreground">{description}</div>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </figcaption>
      )}
      {summary && (
        <p id={summaryId} className="sr-only">
          {summary}
        </p>
      )}
      <div style={height === "auto" ? { minHeight: 200 } : { height }} className="relative">
        {loading ? (
          <div role="status" aria-label="Loading chart" className="flex h-full min-h-[200px] items-end gap-2 pb-6">
            {[48, 72, 40, 88, 64, 96, 56, 80].map((h, i) => (
              <div key={i} style={{ height: `${h}%` }} className="flex-1 animate-pulse-soft rounded-sm bg-muted motion-reduce:animate-none" />
            ))}
          </div>
        ) : empty ? (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-center">
            <p className="text-sm font-medium text-foreground">{emptyMessage}</p>
            <p className="text-xs text-muted-foreground">Try a wider date range or another filter.</p>
          </div>
        ) : (
          children
        )}
      </div>
      {table && !loading && !empty && (
        <details className="group mt-3 text-sm">
          <summary className="inline-flex cursor-pointer select-none items-center gap-1 rounded-sm text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            View data
          </summary>
          <div className="mt-2 max-h-56 overflow-auto rounded-md border border-border">
            <table className="w-full text-left text-xs tabular-nums">
              <caption className="sr-only">{typeof title === "string" ? title : "Chart data"}</caption>
              <thead className="sticky top-0 bg-muted text-muted-foreground">
                <tr>
                  {table.columns.map((c, i) => (
                    <th key={c} scope="col" className={cn("px-3 py-1.5 font-medium", i > 0 && "text-right")}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {table.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, i) =>
                      i === 0 ? (
                        <th key={i} scope="row" className="px-3 py-1.5 font-medium text-foreground">
                          {cell}
                        </th>
                      ) : (
                        <td key={i} className="px-3 py-1.5 text-right text-foreground">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartFigure,
};
