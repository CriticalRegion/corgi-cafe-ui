// ActivityTimeline — original (Hack Design). A vertical audit-style feed on a thin rail: a marker per
// event (icon in a tone), the sentence, a real <time>, optional detail, day group headings,
// an empty state and a loading skeleton. Semantic ol/li, no animation.
import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "primary" | "success" | "warning" | "danger" | "info";

export interface ActivityEvent {
  id: string;
  /** The sentence: <strong>Priya Raman</strong> approved invoice INV-2041. */
  title: React.ReactNode;
  /** ISO timestamp. Rendered in <time dateTime> and used for day grouping. */
  at: string;
  /** Small lucide icon (size is set for you). */
  icon?: React.ReactNode;
  tone?: Tone;
  /** Extra content under the title: a note, a diff, an attachment row. */
  detail?: React.ReactNode;
}

export interface ActivityTimelineProps extends Omit<React.ComponentProps<"ol">, "children"> {
  events: ActivityEvent[];
  /** Group events under day headings (Today, Yesterday, 24 Nov). */
  groupByDay?: boolean;
  /** Current time for relative labels; pass a fixed value in tests and demos. */
  now?: Date;
  /** Accessible name, e.g. "Activity on INV-2041". */
  label: string;
  loading?: boolean;
  emptyMessage?: React.ReactNode;
}

const markerTone: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-primary/10 text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-destructive-soft text-destructive",
  info: "bg-info-soft text-info",
};

const dayKey = (iso: string) => new Date(iso).toISOString().slice(0, 10);

function dayLabel(key: string, now: Date) {
  const today = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 86_400_000).toISOString().slice(0, 10);
  if (key === today) return "Today";
  if (key === yesterday) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(key));
}

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC", hour12: false });
const full = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export function ActivityTimeline({
  events,
  groupByDay = true,
  now = new Date(),
  label,
  loading = false,
  emptyMessage = "No activity yet",
  className,
  ...props
}: ActivityTimelineProps) {
  if (loading) {
    return (
      <ol aria-label={label} aria-busy className={cn("grid gap-5", className)} {...props}>
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="flex gap-3">
            <div className="size-7 shrink-0 animate-pulse-soft rounded-full bg-muted motion-reduce:animate-none" />
            <div className="grid flex-1 gap-2 pt-1">
              <div className="h-3.5 w-3/4 animate-pulse-soft rounded-sm bg-muted motion-reduce:animate-none" />
              <div className="h-3 w-24 animate-pulse-soft rounded-sm bg-muted motion-reduce:animate-none" />
            </div>
          </li>
        ))}
      </ol>
    );
  }

  if (events.length === 0) {
    return (
      <p className={cn("rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground", className)}>
        {emptyMessage}
      </p>
    );
  }

  const sorted = [...events].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const groups: { key: string; items: ActivityEvent[] }[] = [];
  for (const e of sorted) {
    const key = groupByDay ? dayKey(e.at) : "all";
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(e);
    else groups.push({ key, items: [e] });
  }

  return (
    <div className={cn("grid gap-6", className)}>
      {groups.map((g) => (
        <section key={g.key} aria-label={groupByDay ? dayLabel(g.key, now) : undefined}>
          {groupByDay && <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">{dayLabel(g.key, now)}</h3>}
          <ol aria-label={groupByDay ? undefined : label} className="relative grid" {...(g === groups[0] ? props : {})}>
            {g.items.map((e, i) => (
              <li key={e.id} className="relative flex gap-3 pb-5 last:pb-0">
                {i < g.items.length - 1 && <span aria-hidden className="absolute bottom-0 left-3.5 top-7 w-px -translate-x-1/2 bg-border" />}
                <span
                  aria-hidden
                  className={cn("relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ring-4 ring-background [&_svg]:size-3.5", markerTone[e.tone ?? "neutral"])}
                >
                  {e.icon ?? <span className="size-1.5 rounded-full bg-current" />}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm text-foreground [&_strong]:font-medium">{e.title}</p>
                  <time dateTime={e.at} title={full.format(new Date(e.at)) + " UTC"} className="text-xs tabular-nums text-muted-foreground">
                    {clock.format(new Date(e.at))} UTC
                  </time>
                  {e.detail && <div className="mt-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">{e.detail}</div>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
