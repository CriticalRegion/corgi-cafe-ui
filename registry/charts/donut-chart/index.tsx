// DonutChart — adapted from shadcn/ui chart-pie-donut-text (MIT, https://github.com/shadcn-ui/ui)
// with the Tremor Raw DonutChart legend idea (Apache-2.0, https://github.com/tremorlabs/tremor).
// Built on Recharts Pie. Changes: chart-1..5 tokens, centre total label, an interactive legend list
// with value and share that highlights the matching slice, text summary, "View data" table,
// loading and empty states.
import { useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import {
  ChartContainer,
  ChartFigure,
  ChartTooltip,
  ChartTooltipContent,
  seriesColor,
  type ChartConfig,
} from "@/registry/charts/chart-container";

export interface DonutSlice {
  name: string;
  value: number;
  /** Any CSS colour; defaults to var(--chart-1..5) by position (repeats after five). */
  color?: string;
}

export interface DonutChartProps {
  data: DonutSlice[];
  valueFormatter?: (value: number) => string;
  /** Small caption under the total in the centre, e.g. "Total spend". */
  centerLabel?: string;
  /** Overrides the centre number; defaults to the formatted sum. */
  centerValue?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  summary?: string;
  actions?: React.ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: React.ReactNode;
  /** Diameter of the ring area in px. */
  size?: number;
  className?: string;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function DonutChart({
  data,
  valueFormatter = (n) => n.toLocaleString(),
  centerLabel = "Total",
  centerValue,
  title,
  description,
  summary,
  actions,
  loading,
  empty,
  emptyMessage,
  size = 200,
  className,
}: DonutChartProps) {
  const reduceMotion = useReducedMotionConfig();
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const share = (v: number) => (total ? `${((v / total) * 100).toFixed(1)}%` : "0%");

  const config: ChartConfig = Object.fromEntries(
    data.map((d, i) => [slug(d.name), { label: d.name, color: d.color ?? `var(--chart-${(i % 5) + 1})` }]),
  );

  const biggest = data.reduce((a, b) => (b.value > a.value ? b : a), data[0] ?? { name: "", value: 0 });

  return (
    <ChartFigure
      title={title}
      description={description}
      actions={actions}
      loading={loading}
      empty={empty || data.length === 0 || total === 0}
      emptyMessage={emptyMessage}
      height="auto"
      className={className}
      summary={
        summary ??
        `${centerLabel} is ${centerValue ?? valueFormatter(total)}. ${biggest.name} is the largest share at ${share(biggest.value)}.`
      }
      table={{
        columns: ["Category", "Value", "Share"],
        rows: data.map((d) => [d.name, valueFormatter(d.value), share(d.value)]),
      }}
    >
      <div className="flex h-full flex-col items-center gap-6 sm:flex-row sm:items-center">
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <ChartContainer config={config} className="size-full">
            <PieChart>
              <ChartTooltip
                content={<ChartTooltipContent hideLabel nameKey="name" valueFormatter={valueFormatter} />}
              />
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                paddingAngle={data.length > 1 ? 2 : 0}
                cornerRadius={3}
                stroke="var(--card)"
                strokeWidth={2}
                isAnimationActive={!reduceMotion}
                onMouseEnter={(_, i) => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                {data.map((d, i) => (
                  <Cell
                    key={d.name}
                    fill={seriesColor(config, slug(d.name))}
                    fillOpacity={active === null || active === i ? 1 : 0.35}
                    style={{ transition: "fill-opacity 150ms var(--ease-standard)" }}
                  />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-display text-2xl font-semibold tabular-nums text-foreground">
              {active === null ? (centerValue ?? valueFormatter(total)) : valueFormatter(data[active]!.value)}
            </span>
            <span className="max-w-[60%] truncate text-xs text-muted-foreground">
              {active === null ? centerLabel : data[active]!.name}
            </span>
          </div>
        </div>

        <ul className="w-full min-w-0 flex-1 divide-y divide-border text-sm">
          {data.map((d, i) => (
            <li
              key={d.name}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              className={cn(
                "flex items-center gap-3 rounded-sm px-1 py-2 outline-none transition-colors duration-150 ease-standard",
                "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                active === i && "bg-accent",
              )}
            >
              <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: seriesColor(config, slug(d.name)) }} />
              <span className="min-w-0 flex-1 truncate text-foreground">{d.name}</span>
              <span className="tabular-nums text-muted-foreground">{share(d.value)}</span>
              <span className="w-20 text-right font-medium tabular-nums text-foreground">{valueFormatter(d.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartFigure>
  );
}
