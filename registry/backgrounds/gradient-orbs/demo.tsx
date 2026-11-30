import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { GradientOrbs } from "@/registry/backgrounds/gradient-orbs";
import { NoiseTexture } from "@/registry/backgrounds/noise-texture";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Hero mesh with grain",
    description: "Three token-coloured orbs drifting slowly; grain on top stops colour banding.",
    layout: "full",
    render: () => (
      <section className="relative isolate flex min-h-[440px] flex-col items-center justify-center gap-5 overflow-hidden px-6 text-center">
        <GradientOrbs className="-z-20" />
        <NoiseTexture className="-z-10" opacity={0.06} />
        <h1 className="max-w-2xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Forecast cash a quarter ahead
        </h1>
        <p className="max-w-md text-muted-foreground">
          Driver-based models that update when your bank feeds do. Used by 1,400 finance teams.
        </p>
        <Button size="lg">
          See a sample model
          <ArrowRightIcon />
        </Button>
      </section>
    ),
  },
  {
    name: "Single-colour glow, still",
    description: "One primary orb, animate=false: a calm backdrop for a pricing card.",
    render: () => (
      <div className="relative isolate w-full max-w-sm overflow-hidden rounded-2xl border bg-card p-8 shadow-overlay">
        <GradientOrbs colors={["var(--primary)"]} intensity={0.3} blur={60} animate={false} className="-z-10" />
        <p className="text-sm font-medium text-primary">Scale</p>
        <p className="mt-2 font-display text-4xl font-semibold">
          $480<span className="text-base font-normal text-muted-foreground"> / month</span>
        </p>
        <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
          <li>Unlimited entities</li>
          <li>SOC 2 Type II report</li>
          <li>Dedicated close specialist</li>
        </ul>
      </div>
    ),
  },
];
