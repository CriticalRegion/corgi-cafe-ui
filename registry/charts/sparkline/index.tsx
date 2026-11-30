// Sparkline — inspired by the Tremor Blocks "Spark Charts" and Tremor Raw SparkChart (Apache-2.0 /
// MIT, https://github.com/tremorlabs/tremor). Original implementation on d3-shape (ISC): no chart
// framework, scales to its container, labelled for screen readers, with a trend-aware colour.
import { useId } from "react";
import { area, curveMonotoneX, line } from "d3-shape";
import { cn } from "@/lib/utils";

type Tone = "auto" | "neutral" | "positive" | "negative" | "primary";

export interface SparklineProps {
  /** Ordered values, oldest first. Needs at least two points. */
  data: number[];
  variant?: "line" | "area" | "bar";
  /** auto: green when the last value is above the first, red when below (set invert for cost metrics). */
  tone?: Tone;
  /** Flip auto colouring where lower is better (latency, churn, cost). */
  invert?: boolean;
  /** Dot on the latest value (line and area). */
  showLast?: boolean;
  /** Text alternative. Describe the metric, period and direction: "Signups, last 30 days, up 18%". */
  label: string;
  className?: string;
}

const strokeFor: Record<Exclude<Tone, "auto">, string> = {
  neutral: "text-muted-foreground",
  positive: "text-success",
  negative: "text-destructive",
  primary: "text-chart-1",
};

const W = 100;
const H = 32;
const PAD = 3;

export function Sparkline({
  data,
  variant = "line",
  tone = "auto",
  invert = false,
  showLast = true,
  label,
  className,
}: SparklineProps) {
  const id = useId().replace(/:/g, "");
  if (data.length < 2) return <span role="img" aria-label={`${label}: not enough data`} className={cn("inline-block h-8 w-24", className)} />;

  const min = Math.min(...data);
  const max = Math.max(...data);
  // Floor the span at 10% of the peak so noise on a near-flat series stays flat.
  const span = Math.max(max - min, Math.abs(max) * 0.1) || 1;
  const x = (i: number) => (i / (data.length - 1)) * W;
  const y = (v: number) => H - PAD - ((v - min) / span) * (H - PAD * 2);

  const delta = data[data.length - 1]! - data[0]!;
  const resolved: Exclude<Tone, "auto"> =
    tone === "auto" ? (delta === 0 ? "neutral" : (delta > 0) !== invert ? "positive" : "negative") : tone;

  const points: [number, number][] = data.map((v, i) => [x(i), y(v)]);
  const linePath = line<[number, number]>().curve(curveMonotoneX)(points) ?? "";
  const areaPath =
    area<[number, number]>()
      .curve(curveMonotoneX)
      .x((d) => d[0])
      .y0(H)
      .y1((d) => d[1])(points) ?? "";

  const barW = W / data.length;
  const last = points[points.length - 1]!;

  return (
    <span
      role="img"
      aria-label={label}
      className={cn("relative inline-block h-8 w-24 align-middle", strokeFor[resolved], className)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden className="size-full overflow-visible">
        {variant === "area" && (
          <>
            <defs>
              <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={0.28} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d={areaPath} fill={`url(#spark-${id})`} />
          </>
        )}
        {variant !== "bar" && (
          <path d={linePath} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        )}
        {variant === "bar" &&
          data.map((v, i) => (
            <rect
              key={i}
              x={i * barW + barW * 0.15}
              width={barW * 0.7}
              y={y(v)}
              height={Math.max(H - y(v), 1.5)}
              rx={1}
              fill="currentColor"
              opacity={i === data.length - 1 ? 1 : 0.45}
            />
          ))}
      </svg>
      {showLast && variant !== "bar" && (
        <span
          aria-hidden
          className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current ring-2 ring-card"
          style={{ left: `${(last[0] / W) * 100}%`, top: `${(last[1] / H) * 100}%` }}
        />
      )}
    </span>
  );
}
