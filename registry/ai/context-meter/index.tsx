// Adapted from Vercel AI Elements `context.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.), with
// the segmented breakdown and compact threshold ideas from Kokonut UI `ai-context-meter.tsx` (MIT).
// Kept: a small ring plus percentage as the trigger, and a panel with used/limit, a bar, a
// token breakdown and cost. Changed: a Radix Popover (click and keyboard, not hover only), the
// bar is segmented by what fills the window (system, tools, files, messages) in chart tokens,
// warning and critical thresholds switch to warning/destructive tokens, a compact-at marker on
// the bar with an optional Compact action, and no tokenlens dependency (pass cost yourself).
import { Popover } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/actions/button";

interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
}

const SEGMENT_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("en-US");
const pct = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 4 });

type ContextMeterProps = {
  /** What fills the window, in drawing order. */
  segments: ContextSegment[];
  /** Context window size in tokens. */
  limit: number;
  /** Share (0-1) at which the conversation compacts. Draws a marker. Default 0.85. */
  compactAt?: number;
  /** Share (0-1) where the meter turns to the warning colour. Default 0.7. */
  warnAt?: number;
  model?: string;
  /** Spend so far in USD. */
  cost?: number;
  /** Input/output split for the footer, if known. */
  usage?: { input: number; output: number; reasoning?: number; cached?: number };
  onCompact?: () => void;
  defaultOpen?: boolean;
  className?: string;
};

function Ring({ value, tone }: { value: number; tone: "ok" | "warn" | "critical" }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <svg aria-hidden="true" viewBox="0 0 18 18" className="size-4 -rotate-90">
      <circle cx="9" cy="9" r={r} fill="none" strokeWidth="2.25" className="stroke-border" />
      <circle
        cx="9"
        cy="9"
        r={r}
        fill="none"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(1, value))}
        className={cn(
          "transition-[stroke-dashoffset] duration-500 ease-emphasized motion-reduce:transition-none",
          tone === "critical" ? "stroke-destructive" : tone === "warn" ? "stroke-warning" : "stroke-foreground/70",
        )}
      />
    </svg>
  );
}

function ContextMeter({
  segments,
  limit,
  compactAt = 0.85,
  warnAt = 0.7,
  model,
  cost,
  usage,
  onCompact,
  defaultOpen,
  className,
}: ContextMeterProps) {
  const used = segments.reduce((s, x) => s + x.tokens, 0);
  const share = used / limit;
  const tone = share >= compactAt ? "critical" : share >= warnAt ? "warn" : "ok";
  const left = Math.max(0, limit - used);

  return (
    <Popover.Root defaultOpen={defaultOpen}>
      <Popover.Trigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={`Context: ${pct.format(share)} used of ${compact.format(limit)} tokens`}
          className={cn(
            "gap-1.5 px-2 tabular-nums",
            tone === "critical" ? "text-destructive" : tone === "warn" ? "text-warning" : "text-muted-foreground",
            className,
          )}
        >
          <Ring value={share} tone={tone} />
          {pct.format(share)}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 w-72 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-overlay"
        >
          <div className="space-y-3 p-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium">Context window</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {compact.format(used)} / {compact.format(limit)}
              </span>
            </div>
            <div className="relative">
              <div
                role="meter"
                aria-label="Context used"
                aria-valuemin={0}
                aria-valuemax={limit}
                aria-valuenow={used}
                aria-valuetext={`${full.format(used)} of ${full.format(limit)} tokens`}
                className="flex h-2 gap-px overflow-hidden rounded-full bg-muted"
              >
                {segments.map((s, i) => (
                  <div
                    key={s.id}
                    className="h-full transition-[width] duration-500 ease-emphasized first:rounded-l-full motion-reduce:transition-none"
                    style={{ width: `${(s.tokens / limit) * 100}%`, background: SEGMENT_COLORS[i % SEGMENT_COLORS.length] }}
                  />
                ))}
              </div>
              <span
                aria-hidden="true"
                className="absolute -top-1 -bottom-1 w-px bg-foreground/50"
                style={{ left: `${compactAt * 100}%` }}
                title="Compacts here"
              />
            </div>
            <ul className="space-y-1.5 text-xs">
              {segments.map((s, i) => (
                <li key={s.id} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-[2px]" style={{ background: SEGMENT_COLORS[i % SEGMENT_COLORS.length] }} />
                  <span className="flex-1 text-muted-foreground">{s.label}</span>
                  <span className="font-mono text-foreground tabular-nums">{compact.format(s.tokens)}</span>
                </li>
              ))}
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-[2px] bg-muted ring-1 ring-border ring-inset" />
                <span className="flex-1 text-muted-foreground">Free</span>
                <span className="font-mono text-foreground tabular-nums">{compact.format(left)}</span>
              </li>
            </ul>
            {tone !== "ok" && (
              <p className={cn("rounded-md px-2.5 py-2 text-xs leading-relaxed", tone === "critical" ? "bg-destructive-soft text-destructive" : "bg-warning-soft text-warning")}>
                {tone === "critical"
                  ? "Nearly full. Older turns will be summarised on the next message."
                  : `Compacts at ${pct.format(compactAt)}. About ${compact.format(Math.max(0, limit * compactAt - used))} tokens to go.`}
              </p>
            )}
          </div>
          {(model || cost !== undefined || usage || onCompact) && (
            <div className="space-y-1.5 border-t border-border bg-muted/40 px-3.5 py-2.5 text-xs">
              {usage && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-0.5 pb-1 text-muted-foreground">
                  {(
                    [
                      ["Input", usage.input],
                      ["Output", usage.output],
                      ["Reasoning", usage.reasoning],
                      ["Cached", usage.cached],
                    ] as const
                  )
                    .filter(([, v]) => v !== undefined)
                    .map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-2">
                        <dt>{k}</dt>
                        <dd className="font-mono text-foreground tabular-nums">{compact.format(v ?? 0)}</dd>
                      </div>
                    ))}
                </dl>
              )}
              <div className="flex items-center gap-2">
                {model && <span className="font-mono text-muted-foreground">{model}</span>}
                {cost !== undefined && <span className="ml-auto font-mono text-foreground tabular-nums">{usd.format(cost)}</span>}
                {onCompact && (
                  <Button size="xs" variant="outline" className={cn(cost === undefined && "ml-auto")} onClick={onCompact}>
                    Compact now
                  </Button>
                )}
              </div>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export { ContextMeter, type ContextMeterProps, type ContextSegment };
