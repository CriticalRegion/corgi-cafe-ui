// BarChart — adapted from shadcn/ui charts (MIT, https://github.com/shadcn-ui/ui) and the Tremor Raw
// BarChart API shape (Apache-2.0, https://github.com/tremorlabs/tremor): data + index + series.
// Built on Recharts. Changes: chart-1..5 tokens, vertical or horizontal layout, grouped or stacked,
// titled axes with units, auto text summary, "View data" table, loading and empty states.
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useReducedMotionConfig } from "motion/react";
import {
  ChartContainer,
  ChartFigure,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/charts/chart-container";

export interface BarSeries {
  key: string;
  label: string;
  /** Any CSS colour; defaults to var(--chart-1..5) by position. */
  color?: string;
}

export interface BarChartProps<T extends Record<string, string | number>> {
  data: T[];
  /** Field holding each bar's category label. */
  index: keyof T & string;
  series: BarSeries[];
  /** "vertical" = columns (default), "horizontal" = bars run left to right (best for long labels). */
  layout?: "vertical" | "horizontal";
  stacked?: boolean;
  valueFormatter?: (value: number) => string;
  tickFormatter?: (value: number) => string;
  /** Axis titles. Include the unit: "Orders per week". */
  categoryLabel?: string;
  valueLabel?: string;
  /** Width in px reserved for category names in horizontal layout. */
  categoryWidth?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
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
  series: BarSeries[],
  fmt: (n: number) => string,
) {
  if (!data.length) return "No data.";
  return series
    .map((s) => {
      const top = data.reduce((a, b) => (Number(b[s.key]) > Number(a[s.key]) ? b : a));
      const low = data.reduce((a, b) => (Number(b[s.key]) < Number(a[s.key]) ? b : a));
      return `${s.label}: highest is ${top[index]} at ${fmt(Number(top[s.key]))}, lowest is ${low[index]} at ${fmt(Number(low[s.key]))}.`;
    })
    .join(" ");
}

export function BarChart<T extends Record<string, string | number>>({
  data,
  index,
  series,
  layout = "vertical",
  stacked = false,
  valueFormatter = (n) => n.toLocaleString(),
  tickFormatter,
  categoryLabel,
  valueLabel,
  categoryWidth = 96,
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
}: BarChartProps<T>) {
  const reduceMotion = useReducedMotionConfig();
  const config: ChartConfig = Object.fromEntries(series.map((s) => [s.key, { label: s.label, color: s.color }]));
  const horizontal = layout === "horizontal";
  const muted = "var(--muted-foreground)";
  const tick = tickFormatter ?? valueFormatter;

  const categoryAxis = horizontal ? (
    <YAxis
      type="category"
      dataKey={index as string}
      tickLine={false}
      axisLine={false}
      tickMargin={8}
      width={categoryWidth}
      label={categoryLabel ? { value: categoryLabel, angle: -90, position: "insideLeft", fill: muted, fontSize: 12, style: { textAnchor: "middle" } } : undefined}
    />
  ) : (
    <XAxis
      dataKey={index as string}
      tickLine={false}
      axisLine={{ stroke: "var(--border)" }}
      tickMargin={8}
      label={categoryLabel ? { value: categoryLabel, position: "insideBottom", offset: -14, fill: muted, fontSize: 12 } : undefined}
    />
  );
  const valueAxis = horizontal ? (
    <XAxis
      type="number"
      tickLine={false}
      axisLine={{ stroke: "var(--border)" }}
      tickMargin={8}
      tickFormatter={tick}
      label={valueLabel ? { value: valueLabel, position: "insideBottom", offset: -14, fill: muted, fontSize: 12 } : undefined}
    />
  ) : (
    <YAxis
      type="number"
      tickLine={false}
      axisLine={false}
      tickMargin={6}
      width={valueLabel ? 64 : 48}
      tickFormatter={tick}
      label={valueLabel ? { value: valueLabel, angle: -90, position: "insideLeft", offset: 4, fill: muted, fontSize: 12, style: { textAnchor: "middle" } } : undefined}
    />
  );

  const bottomLabelled = horizontal ? Boolean(valueLabel) : Boolean(categoryLabel);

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
        columns: [categoryLabel ?? index, ...series.map((s) => s.label)],
        rows: data.map((row) => [row[index] as string, ...series.map((s) => valueFormatter(Number(row[s.key])))]),
      }}
    >
      <ChartContainer config={config}>
        <RechartsBarChart
          accessibilityLayer
          data={data}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ top: 8, right: 12, left: 0, bottom: bottomLabelled ? 18 : 0 }}
          barCategoryGap={horizontal ? "22%" : "18%"}
        >
          {showGrid && (
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="3 3"
              vertical={horizontal}
              horizontal={!horizontal}
            />
          )}
          {categoryAxis}
          {valueAxis}
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            content={<ChartTooltipContent indicator="dot" valueFormatter={valueFormatter} />}
          />
          {showLegend && <ChartLegend verticalAlign="top" itemSorter={null} content={<ChartLegendContent />} />}
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              fill={`var(--color-${s.key})`}
              stackId={stacked ? "a" : undefined}
              radius={stacked ? (i === series.length - 1 ? 3 : 0) : horizontal ? [0, 3, 3, 0] : [3, 3, 0, 0]}
              maxBarSize={44}
              isAnimationActive={!reduceMotion}
            />
          ))}
        </RechartsBarChart>
      </ChartContainer>
    </ChartFigure>
  );
}
