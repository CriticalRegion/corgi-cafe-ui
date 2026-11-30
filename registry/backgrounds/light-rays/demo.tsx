import { Button } from "@/registry/actions/button";
import { LightRays } from "@/registry/backgrounds/light-rays";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Launch hero",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[460px] flex-col items-center justify-center gap-5 overflow-hidden px-6 text-center">
        <LightRays className="-z-10" />
        <p className="text-sm font-medium text-primary">Version 4.0 · out today</p>
        <h1 className="max-w-2xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Search every contract you have ever signed
        </h1>
        <div className="flex gap-3">
          <Button size="lg">Get early access</Button>
          <Button size="lg" variant="outline">
            Read the release notes
          </Button>
        </div>
      </section>
    ),
  },
  {
    name: "Off-centre source in a card",
    description: "origin moves the light source; fewer rays suit a smaller surface.",
    render: () => (
      <div className="relative isolate h-72 w-full max-w-lg overflow-hidden rounded-2xl border bg-card p-8 shadow-overlay">
        <LightRays className="-z-10" count={5} origin={20} intensity={0.22} />
        <p className="text-sm text-muted-foreground">Annual report</p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">2026 in review</h2>
        <p className="mt-2 max-w-xs text-sm text-muted-foreground">
          $84M processed, 3.1M invoices sent and the year we went carbon-negative.
        </p>
      </div>
    ),
  },
];
