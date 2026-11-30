import { useRef } from "react";
import { BanknoteIcon, FileTextIcon, ScanLineIcon, SendIcon, type LucideIcon } from "lucide-react";
import { Parallax, StickyStory, type StickyStoryStep } from "@/registry/motion/sticky-story";
import type { Demo } from "@/registry/types";

function Visual({ icon: Icon, chart, caption }: { icon: LucideIcon; chart: string; caption: string }) {
  return (
    <div className="grid h-full place-items-center p-6" style={{ background: `color-mix(in oklab, ${chart} 14%, var(--card))` }}>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-card shadow-raised">
          <Icon className="size-6" style={{ color: chart }} aria-hidden />
        </span>
        <p className="font-mono text-xs text-muted-foreground">{caption}</p>
      </div>
    </div>
  );
}

const steps: StickyStoryStep[] = [
  { id: "draft", title: "Draft from a template", body: "Line items, tax rates and payment terms come from the customer record.", visual: <Visual icon={FileTextIcon} chart="var(--chart-1)" caption="INV-2042 · Draft" /> },
  { id: "send", title: "Send with a pay link", body: "The customer pays by card, bank transfer or Apple Pay without creating an account.", visual: <Visual icon={SendIcon} chart="var(--chart-2)" caption="Sent to finance@northwind.co" /> },
  { id: "match", title: "Match the payment", body: "Incoming transfers are matched to the invoice by reference and amount.", visual: <Visual icon={ScanLineIcon} chart="var(--chart-3)" caption="Matched · $4,180.00" /> },
  { id: "payout", title: "Paid out next day", body: "Funds land in your account the next business day, with the fee itemised.", visual: <Visual icon={BanknoteIcon} chart="var(--chart-4)" caption="Payout · Fri 13 Dec" /> },
];

function StoryDemo() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="h-[28rem] w-full max-w-3xl overflow-y-auto rounded-lg border border-border bg-background px-6">
      <div className="py-10">
        <p className="text-xs text-muted-foreground">Scroll inside the panel.</p>
        <h3 className="mt-1 font-display text-2xl font-semibold">From draft to payout</h3>
      </div>
      <StickyStory steps={steps} container={ref} />
      <div className="h-48" />
    </div>
  );
}

function ParallaxDemo() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="h-96 w-full max-w-2xl overflow-y-auto rounded-lg border border-border bg-background">
      <div className="h-40" />
      <section className="relative mx-6 h-80 overflow-hidden rounded-xl bg-muted">
        <Parallax container={ref} speed={0.25} className="absolute inset-x-0 -top-1/4 h-[150%]">
          <div className="h-full w-full" style={{ background: "repeating-linear-gradient(135deg, color-mix(in oklab, var(--primary) 10%, transparent) 0 12px, transparent 12px 28px)" }} />
        </Parallax>
        <div className="relative flex h-full flex-col justify-end p-6">
          <p className="font-mono text-xs text-muted-foreground">Field notes · Lofoten, March</p>
          <h3 className="font-display text-2xl font-semibold">The background drifts at a quarter of scroll speed</h3>
        </div>
      </section>
      <div className="h-96" />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Sticky storytelling", description: "Text steps scroll past; the sticky visual and dots follow the active step.", render: () => <StoryDemo /> },
  { name: "Parallax layer", description: "A background layer drifts slower than the content above it.", render: () => <ParallaxDemo /> },
];
