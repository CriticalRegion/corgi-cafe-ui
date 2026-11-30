import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { PatternBackground } from "@/registry/backgrounds/pattern-background";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Dots behind a hero",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[420px] flex-col items-center justify-center gap-5 overflow-hidden px-6 text-center">
        <PatternBackground variant="dots" fade="ellipse" className="-z-10" />
        <p className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
          New: multi-entity consolidation
        </p>
        <h1 className="max-w-xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Month-end close for teams that hate spreadsheets
        </h1>
        <Button size="lg">
          Start a 14-day trial
          <ArrowRightIcon />
        </Button>
      </section>
    ),
  },
  {
    name: "Grid with highlighted cells",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[360px] items-end overflow-hidden p-8">
        <PatternBackground
          variant="grid"
          fade="top"
          squares={[
            [3, 1],
            [5, 2],
            [8, 1],
            [12, 3],
            [15, 2],
            [20, 1],
          ]}
          className="-z-10"
        />
        <div className="max-w-md space-y-2">
          <h2 className="font-display text-2xl font-semibold">Built on a ledger you can audit</h2>
          <p className="text-sm text-muted-foreground">
            Every balance is derived from immutable entries. Export the full journal at any time.
          </p>
        </div>
      </section>
    ),
  },
  {
    name: "Dashed grid in an empty state",
    render: () => (
      <div className="relative isolate flex h-64 w-full max-w-lg flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border bg-card text-center">
        <PatternBackground variant="dashed-grid" size={24} fade="radial" className="-z-10" />
        <p className="font-medium">No webhooks yet</p>
        <p className="max-w-xs text-sm text-muted-foreground">Send payout and dispute events to your own endpoint.</p>
        <Button size="sm" variant="outline">
          Add endpoint
        </Button>
      </div>
    ),
  },
];
