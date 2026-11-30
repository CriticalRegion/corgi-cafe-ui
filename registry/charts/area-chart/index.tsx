// AreaChart — adapted from shadcn/ui charts (MIT, https://github.com/shadcn-ui/ui) and the Tremor Raw
// AreaChart API shape (Apache-2.0, https://github.com/tremorlabs/tremor): data + index + series.
// Built on Recharts. Changes: chart-1..5 tokens, labelled axes with units, an auto-written text
// summary, a "View data" table, loading and empty states, and a line-only variant.
import { useId } from "react";
import { useReducedMotionConfig } from "motion/react";
import { Area, AreaChart as RechartsAreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartFigure,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  seriesColor,
  type ChartConfig,
} from "@/registry/charts/chart-container";

export interface ChartSeries {
  /** Key of the numeric field in each data row. */
  key: string;
  label: string;
  /** Any CSS colour; defaults to var(--chart-1..5) by position. */
  color?: string;
}

export interface AreaChartProps<T extends Record<string, string | number>> {
  data: T[];
  /** Field used for the x axis (a label such as "Mar" or "12 Oct"). */
  index: keyof T & string;
  series: ChartSeries[];
  /** "area" fills under the line; "line" draws the line only. */
  variant?: "area" | "line";
  curve?: "monotone" | "linear" | "step";
  /** Stack the series instead of overlaying them (area variant only). */
  stacked?: boolean;
  /** Formats values in the tooltip, axis ticks and data table, e.g. (n) => `$${n.toLocaleString()}`. */
  valueFormatter?: (value: number) => string;
  /** Shorter formatter for y ticks, e.g. (n) => `$${n / 1000}k`. Defaults to valueFormatter. */
  tickFormatter?: (value: number) => string;
  /** Axis titles. Always include the unit: "Revenue (USD)". */
  xLabel?: string;
  yLabel?: string;
  yDomain?: [number | "auto" | "dataMin", number | "auto" | "dataMax"];
  showLegend?: boolean;
  showGrid?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Overrides the auto-written text summary read by screen readers. */
  summary?: string;
  actions?: React.ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: React.ReactNode;
  height?: number;
  className?: string;
}

function buildSummary<T extends Record<string, string | number>>(
  data: T[],
  index: string,
  series: ChartSeries[],
  fmt: (n: number) => string,
) {
  if (!data.length) return "No data.";
  const first = data[0]!;
  const last = data[data.length - 1]!;
  return series
    .map((s) => {
      const peak = data.reduce((a, b) => (Number(b[s.key]) > Number(a[s.key]) ? b : a));
      return `${s.label} went from ${fmt(Number(first[s.key]))} at ${first[index]} to ${fmt(Number(last[s.key]))} at ${last[index]}, peaking at ${fmt(Number(peak[s.key]))} at ${peak[index]}.`;
    })
    .join(" ");
}

export function AreaChart<T extends Record<string, string | number>>({
  data,
  index,
  series,
  variant = "area",
  curve = "monotone",
  stacked = false,
  valueFormatter = (n) => n.toLocaleString(),
  tickFormatter,
  xLabel,
  yLabel,
  yDomain,
  showLegend = series.length > 1,
  showGrid = true,
  title,
  description,
  summary,
  actions,
  loading,
  empty,
  emptyMessage,
  height = 280,
  className,
}: AreaChartProps<T>) {
  const config: ChartConfig = Object.fromEntries(series.map((s) => [s.key, { label: s.label, color: s.color }]));
  const reduceMotion = useReducedMotionConfig();
  const uid = useId().replace(/:/g, "");
  const gradId = (key: string) => `fill-${uid}-${key.replace(/[^a-z0-9]/gi, "")}`;
  const muted = "var(--muted-foreground)";

  return (
    <ChartFigure
      title={title}
      description={description}
      actions={actions}
      loading={loading}
      empty={empty || data.length === 0}
      emptyMessage={emptyMessage}
      height={height}
      className={className}
      summary={summary ?? buildSummary(data, index, series, valueFormatter)}
      table={{
        columns: [xLabel ?? index, ...series.map((s) => s.label)],
        rows: data.map((row) => [row[index] as string, ...series.map((s) => valueFormatter(Number(row[s.key])))]),
      }}
    >
      <ChartContainer config={config}>
        <RechartsAreaChart accessibilityLayer data={data} margin={{ top: 8, right: 12, left: 0, bottom: xLabel ? 18 : 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={gradId(s.key)} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={`var(--color-${s.key})`} stopOpacity={0.28} />
                <stop offset="100%" stopColor={`var(--color-${s.key})`} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          {showGrid && <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />}
          <XAxis
            dataKey={index as string}
            tickLine={false}
            axisLine={{ stroke: "var(--border)" }}
            tickMargin={8}
            minTickGap={24}
            label={xLabel ? { value: xLabel, position: "insideBottom", offset: -14, fill: muted, fontSize: 12 } : undefined}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={6}
            width={yLabel ? 64 : 48}
            domain={yDomain}
            tickFormatter={tickFormatter ?? valueFormatter}
            label={
              yLabel
                ? { value: yLabel, angle: -90, position: "insideLeft", offset: 4, fill: muted, fontSize: 12, style: { textAnchor: "middle" } }
                : undefined
            }
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            content={<ChartTooltipContent indicator="line" valueFormatter={valueFormatter} />}
          />
          {series.map((s) => (
            <Area
              key={s.key}
              dataKey={s.key}
              type={curve}
              stackId={stacked && variant === "area" ? "a" : undefined}
              stroke={`var(--color-${s.key})`}
              strokeWidth={2}
              fill={variant === "area" ? `url(#${gradId(s.key)})` : "none"}
              fillOpacity={1}
              dot={false}
              isAnimationActive={!reduceMotion}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)", fill: seriesColor(config, s.key) }}
            />
          ))}
          {showLegend && <ChartLegend verticalAlign="top" itemSorter={null} content={<ChartLegendContent />} />}
        </RechartsAreaChart>
      </ChartContainer>
    </ChartFigure>
  );
}
