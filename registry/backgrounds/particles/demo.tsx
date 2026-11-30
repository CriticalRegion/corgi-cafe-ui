import { Particles } from "@/registry/backgrounds/particles";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Starfield hero",
    description: "twinkle on, slow upward drift. Move the pointer to see the parallax.",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[420px] flex-col items-center justify-center gap-3 overflow-hidden px-6 text-center">
        <Particles className="-z-10" quantity={140} twinkle vy={-0.05} />
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">Orbit · public beta</p>
        <h1 className="max-w-xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Satellite imagery, refreshed every 90 minutes
        </h1>
      </section>
    ),
  },
  {
    name: "Primary-tinted dust in a card",
    render: () => (
      <div className="relative isolate h-64 w-full max-w-md overflow-hidden rounded-2xl border bg-card p-8 shadow-raised">
        <Particles className="-z-10" quantity={40} color="var(--primary)" size={0.6} staticity={30} />
        <p className="text-sm text-muted-foreground">Waitlist</p>
        <p className="mt-1 font-display text-4xl font-semibold tabular-nums">12,408</p>
        <p className="mt-2 text-sm text-muted-foreground">people ahead of you: 3,117</p>
      </div>
    ),
  },
];
