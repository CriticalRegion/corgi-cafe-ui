import { ScrollDrivenReveal } from "@/registry/motion/scroll-driven-reveal";
import type { Demo } from "@/registry/types";

const steps = [
  { t: "Upload your floor plan", d: "PDF, DWG or a phone photo. We trace the walls in about 40 seconds." },
  { t: "Mark the rooms", d: "Tap each room once; area and perimeter fill in to the nearest 0.1 m²." },
  { t: "Get three quotes by Friday", d: "Vetted fitters in Leeds bid on the same plan, so prices compare like for like." },
  { t: "Book a survey", d: "Pick a 2-hour slot. The fitter arrives with your plan already on their tablet." },
];

export const demos: Demo[] = [
  {
    name: "Steps on scroll",
    description: "Scroll the canvas. Each card rises in as it enters; no JavaScript. Without browser support it is simply visible.",
    layout: "padded",
    render: () => (
      <div className="h-[420px] overflow-y-auto rounded-xl border border-border">
        <div className="space-y-6 p-6 pb-64">
          <p className="text-sm text-muted-foreground">How Plansmith works</p>
          {steps.map((s, i) => (
            <ScrollDrivenReveal key={s.t} preset={i % 2 ? "slide-right" : "rise"} className="rounded-lg border border-border bg-card p-5">
              <p className="font-mono text-xs text-muted-foreground tabular-nums">Step {i + 1}</p>
              <h3 className="mt-1 font-display text-lg font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </ScrollDrivenReveal>
          ))}
        </div>
      </div>
    ),
  },
];
