import { PoundSterlingIcon, TrainFrontIcon } from "lucide-react";
import type { Journey } from "@/app/lib/types";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function totalOwedPence(journeys: Journey[]): number {
  return journeys.reduce((sum, j) => sum + j.owedPence, 0);
}

export function OwedBanner({ journeys, loading = false, action }: { journeys: Journey[]; loading?: boolean; action?: React.ReactNode }) {
  if (loading) {
    return (
      <section className="owed-summary flex items-center gap-4 rounded-xl px-5 py-4" role="status">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-primary shadow-sm"><TrainFrontIcon className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-semibold">Checking your journeys</p>
          <p className="mt-0.5 text-sm text-muted-foreground">Looking up the example delay and estimate.</p>
        </div>
        <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-primary/10 sm:block"><span className="block h-full w-2/3 animate-pulse rounded-full bg-primary/50" /></span>
      </section>
    );
  }

  const claimable = journeys.filter((j) => j.owedPence > 0);
  if (claimable.length === 0) {
    return (
      <section className="flex items-center gap-4 rounded-xl border bg-card px-5 py-4" role="status">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"><TrainFrontIcon className="size-5" /></span>
        <div>
          <p className="font-display text-base font-semibold">{journeys.length ? "No compensation estimate this time" : "Your journey check starts here"}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{journeys.length ? "None of these example journeys meets the 15-minute threshold." : "Add a ticket above and we’ll check it for you."}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="owed-summary flex flex-col gap-4 rounded-xl px-5 py-4 sm:flex-row sm:items-center sm:px-6" role="status" aria-label="Compensation estimate">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-primary shadow-sm"><PoundSterlingIcon className="size-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">Your estimated compensation</p>
        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <strong className="font-display text-3xl font-semibold tracking-tight tabular-nums text-foreground sm:text-4xl">{gbp.format(totalOwedPence(journeys) / 100)}</strong>
          <span className="text-sm text-muted-foreground">across {claimable.length} delayed {claimable.length === 1 ? "journey" : "journeys"}</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Estimate from example rail data — not a confirmed payout.</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </section>
  );
}
