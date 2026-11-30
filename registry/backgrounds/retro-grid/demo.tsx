import { RetroGrid } from "@/registry/backgrounds/retro-grid";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Event hero",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[420px] flex-col items-center justify-center gap-3 overflow-hidden px-6 text-center">
        <RetroGrid className="-z-10" />
        <p className="font-mono text-xs tracking-widest text-primary uppercase">Lisbon · 18-19 June 2026</p>
        <h1 className="font-display text-5xl font-bold tracking-tight sm:text-7xl">Buildconf</h1>
        <p className="max-w-md text-muted-foreground">Two days, 40 talks, one 36-hour hackathon. 600 seats.</p>
      </section>
    ),
  },
  {
    name: "Steeper, denser, primary lines",
    render: () => (
      <div className="relative isolate flex h-64 w-full max-w-xl items-center justify-center overflow-hidden rounded-xl border bg-background">
        <RetroGrid className="-z-10" angle={75} cellSize={40} opacity={0.6} lineColor="color-mix(in oklab, var(--primary) 45%, transparent)" />
        <p className="font-display text-3xl font-semibold tracking-tight">Level 2 unlocked</p>
      </div>
    ),
  },
];
