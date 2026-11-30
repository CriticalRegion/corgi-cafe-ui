// Ticket wallet: one card per journey with route, delay and what's owed, and a one-tap "Claim this journey".
// Pure UI: pass journeys in (buildJourneys from app/lib/refund.ts) and handle onDraft.
import { ArrowRightIcon, FileTextIcon, TrainFrontIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { StatusBadge } from "@/registry/data/status-badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/feedback/empty-state";
import type { Journey } from "@/app/lib/types";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const day = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const time = (iso: string) => iso.slice(11, 16);

function delayLabel(j: Journey) {
  if (j.delay.cancelled) return { tone: "danger" as const, text: "Cancelled" };
  if (j.delay.minutesLate >= 15) return { tone: "warning" as const, text: `${j.delay.minutesLate} min late` };
  if (j.delay.minutesLate > 0) return { tone: "neutral" as const, text: `${j.delay.minutesLate} min late` };
  return { tone: "success" as const, text: "On time" };
}

export function Wallet({ journeys, onDraft, drafted = [] }: { journeys: Journey[]; onDraft?: (j: Journey) => void; drafted?: string[] }) {
  if (journeys.length === 0) {
    return (
      <Empty className="rounded-xl border border-dashed bg-white py-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TrainFrontIcon />
          </EmptyMedia>
          <EmptyTitle>No tickets checked yet</EmptyTitle>
          <EmptyDescription>Link a demo ticket source, paste an email, or choose a sample to get started.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <section aria-labelledby="wallet-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">02 · Your tickets</p>
          <h2 id="wallet-title" tabIndex={-1} className="mt-1 font-display text-xl font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Journey wallet <span className="text-sm font-normal text-muted-foreground">· {journeys.length}</span>
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">Example delays, checked against a fixed timetable</p>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {journeys.map((j) => {
          const t = j.ticket;
          const d = delayLabel(j);
          const isDrafted = drafted.includes(t.id);
          return (
            <li key={t.id} className={`journey-card flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground ${j.owedPence > 0 ? "border-primary/20" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    {t.operator} · {day.format(new Date(t.departs))}
                  </p>
                  <p className="mt-1 flex items-center gap-2 font-display text-base font-semibold tracking-tight">
                    <span className="truncate">{t.fromName}</span>
                    <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground" aria-label="to" />
                    <span className="truncate">{t.toName}</span>
                  </p>
                  <p className="text-sm tabular-nums text-muted-foreground">
                    {time(t.departs)} – {time(t.arrives)}
                    {j.delay.actualArrival && j.delay.minutesLate > 0 && <span> · arrived {time(j.delay.actualArrival)}</span>}
                  </p>
                </div>
                <StatusBadge tone={d.tone}>{d.text}</StatusBadge>
              </div>
              <div className="mt-auto flex items-end justify-between gap-3 border-t pt-3">
                <div>
                  <p className="text-xs text-muted-foreground">{j.owedPence > 0 ? "You're owed" : t.type === "return" ? "Return" : "Single"}</p>
                  <p className={j.owedPence > 0 ? "font-display text-xl font-semibold tabular-nums text-primary" : "text-sm tabular-nums text-muted-foreground"}>
                    {j.owedPence > 0 ? gbp.format(j.owedPence / 100) : gbp.format(t.pricePence / 100)}
                  </p>
                </div>
                {j.owedPence > 0 && (
                  <Button size="sm" variant={isDrafted ? "outline" : "default"} onClick={() => onDraft?.(j)}>
                    <FileTextIcon />
                    Claim this journey
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
