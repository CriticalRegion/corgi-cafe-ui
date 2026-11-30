import { NoiseTexture } from "@/registry/backgrounds/noise-texture";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Grain on a hero panel",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden bg-secondary p-10">
        <NoiseTexture opacity={0.12} className="-z-10" />
        <p className="text-sm font-medium text-muted-foreground">Issue 14 · Spring 2026</p>
        <h1 className="mt-2 max-w-2xl font-display text-5xl font-semibold tracking-tight text-balance">
          The quiet economics of small coffee roasters
        </h1>
      </section>
    ),
  },
  {
    name: "Over a primary card",
    description: "Grain in the primary-foreground colour adds tooth to a flat brand block.",
    render: () => (
      <div className="relative isolate w-full max-w-sm overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground shadow-overlay">
        <NoiseTexture opacity={0.14} className="-z-10 text-primary-foreground" />
        <p className="text-sm opacity-80">Annual plan</p>
        <p className="mt-1 font-display text-4xl font-semibold">$1,920</p>
        <p className="mt-4 text-sm opacity-80">Billed yearly · 12 seats · priority support</p>
      </div>
    ),
  },
  {
    name: "Strength comparison",
    description: "Left to right: opacity 0.04, 0.08 and 0.15.",
    render: () => (
      <div className="grid w-full max-w-2xl grid-cols-3 gap-4">
        {[0.04, 0.08, 0.15].map((o) => (
          <div key={o} className="relative isolate flex h-40 items-end overflow-hidden rounded-lg border bg-card p-3">
            <NoiseTexture opacity={o} className="-z-10" />
            <span className="font-mono text-xs text-muted-foreground">opacity {o}</span>
          </div>
        ))}
      </div>
    ),
  },
];
