// ProgressMeter — adapted from Tremor Raw ProgressBar and ProgressCircle (Apache-2.0,
// https://github.com/tremorlabs/tremor, src/components/ProgressBar, src/components/ProgressCircle).
// Changes: status tokens, automatic warning and danger thresholds for usage meters, label and
// value row, indeterminate state, a ring variant, proper progressbar semantics with a visible
// name, and reduced-motion-safe transitions.
import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "auto" | "primary" | "success" | "warning" | "danger" | "neutral";

export interface ProgressMeterProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Current value. Pass null for an indeterminate task (no known end). */
  value: number | null;
  max?: number;
  /** What is being measured. Always visible, and the accessible name. */
  label: string;
  /** Text at the right of the label row. Defaults to "value / max" or the percentage. */
  valueLabel?: string;
  /** Extra line under the bar, e.g. "Resets 1 December". */
  description?: React.ReactNode;
  /** auto: primary, then warning at warnAt and danger at dangerAt (fractions of max). Use for quotas. */
  tone?: Tone;
  warnAt?: number;
  dangerAt?: number;
  variant?: "bar" | "ring";
  /** Ring diameter in px. */
  size?: number;
}

const barTone: Record<Exclude<Tone, "auto">, { track: string; bar: string }> = {
  primary: { track: "bg-primary/15", bar: "bg-primary" },
  success: { track: "bg-success-soft", bar: "bg-success" },
  warning: { track: "bg-warning-soft", bar: "bg-warning" },
  danger: { track: "bg-destructive-soft", bar: "bg-destructive" },
  neutral: { track: "bg-muted", bar: "bg-muted-foreground" },
};

const ringTone: Record<Exclude<Tone, "auto">, string> = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  neutral: "text-muted-foreground",
};

export function ProgressMeter({
  value,
  max = 100,
  label,
  valueLabel,
  description,
  tone = "auto",
  warnAt = 0.8,
  dangerAt = 0.95,
  variant = "bar",
  size = 96,
  className,
  ...props
}: ProgressMeterProps) {
  const id = React.useId();
  const indeterminate = value === null;
  const safe = indeterminate ? 0 : Math.min(max, Math.max(0, value));
  const fraction = max > 0 ? safe / max : 0;
  const resolved: Exclude<Tone, "auto"> =
    tone === "auto" ? (fraction >= dangerAt ? "danger" : fraction >= warnAt ? "warning" : "primary") : tone;
  const text = valueLabel ?? (indeterminate ? "Working" : max === 100 ? `${Math.round(fraction * 100)}%` : `${safe.toLocaleString()} / ${max.toLocaleString()}`);

  const aria = {
    role: "progressbar" as const,
    "aria-labelledby": `${id}-label`,
    "aria-valuemin": 0,
    "aria-valuemax": max,
    "aria-valuenow": indeterminate ? undefined : safe,
    "aria-valuetext": indeterminate ? "In progress" : text,
  };

  if (variant === "ring") {
    const stroke = Math.max(6, size / 11);
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    return (
      <div className={cn("inline-flex flex-col items-center gap-2 text-center", className)} {...props}>
        <div {...aria} className={cn("relative", ringTone[resolved])} style={{ width: size, height: size }}>
          <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - (indeterminate ? 0.25 : fraction))}
              className={cn("transition-[stroke-dashoffset] duration-500 ease-emphasized motion-reduce:transition-none", indeterminate && "animate-pulse-soft motion-reduce:animate-none")}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-semibold tabular-nums text-foreground">
            {indeterminate ? "…" : `${Math.round(fraction * 100)}%`}
          </span>
        </div>
        <span id={`${id}-label`} className="text-sm font-medium text-foreground">
          {label}
        </span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-1.5", className)} {...props}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span id={`${id}-label`} className="font-medium text-foreground">
          {label}
        </span>
        <span className="tabular-nums text-muted-foreground">{text}</span>
      </div>
      <div {...aria} className={cn("h-2 w-full overflow-hidden rounded-full", barTone[resolved].track)}>
        <div
          className={cn(
            "h-full rounded-full transition-[width,background-color] duration-500 ease-emphasized motion-reduce:transition-none",
            barTone[resolved].bar,
            indeterminate && "animate-pulse-soft motion-reduce:animate-none",
          )}
          style={{ width: indeterminate ? "35%" : `${fraction * 100}%` }}
        />
      </div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
  );
}
