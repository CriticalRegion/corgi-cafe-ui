import { FlickeringGrid } from "@/registry/backgrounds/flickering-grid";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Hero with radial fade",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[400px] flex-col items-center justify-center gap-3 overflow-hidden px-6 text-center">
        <FlickeringGrid
          className="-z-10 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_70%)]"
          accentColor="var(--primary)"
          maxOpacity={0.35}
        />
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">Edge network</p>
        <h1 className="max-w-xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          312 regions. 14ms median cold start.
        </h1>
      </section>
    ),
  },
  {
    name: "Card texture",
    description: "Larger squares, slower flicker, confined to one card.",
    render: () => (
      <div className="relative isolate w-full max-w-sm overflow-hidden rounded-xl border bg-card p-6 shadow-raised">
        <FlickeringGrid
          squareSize={3}
          gridGap={5}
          flickerChance={0.15}
          maxOpacity={0.25}
          className="-z-10 [mask-image:linear-gradient(to_bottom_left,black,transparent_60%)]"
        />
        <p className="text-sm text-muted-foreground">Requests today</p>
        <p className="mt-1 font-display text-3xl font-semibold tabular-nums">48.2M</p>
        <p className="mt-3 text-xs text-success">+6.4% vs yesterday</p>
      </div>
    ),
  },
];
