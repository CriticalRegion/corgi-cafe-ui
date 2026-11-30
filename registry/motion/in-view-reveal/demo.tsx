import { useRef, useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { InViewReveal } from "@/registry/motion/in-view-reveal";
import type { Demo } from "@/registry/types";

const sections = [
  { kicker: "01 Capture", title: "Receipts read themselves", body: "Forward a receipt to receipts@yourco.app and the amount, VAT and merchant are filled in within seconds." },
  { kicker: "02 Match", title: "Every card swipe finds its receipt", body: "Transactions are matched by amount, date and merchant. 94% match with no human in the loop." },
  { kicker: "03 Approve", title: "Approvals in the chat you already use", body: "Managers approve from Slack or Teams. Anything over $2,500 goes to finance automatically." },
  { kicker: "04 Close", title: "Month end in an afternoon", body: "Export to Xero, QuickBooks or NetSuite with your chart of accounts already mapped." },
];

function StoryDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  return (
    <div className="w-full max-w-xl space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Scroll inside the panel.</p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            root.current?.scrollTo({ top: 0 });
            setRun((r) => r + 1);
          }}
        >
          <RotateCcwIcon />
          Replay
        </Button>
      </div>
      <div ref={root} key={run} className="h-96 overflow-y-auto rounded-lg border border-border bg-background">
        <div className="flex h-72 items-end p-8">
          <h3 className="font-display text-3xl font-semibold">How expenses close themselves</h3>
        </div>
        {sections.map((s) => (
          <InViewReveal key={s.title} root={root} as="section" className="border-t border-border px-8 py-16">
            <p className="font-mono text-xs text-muted-foreground">{s.kicker}</p>
            <h4 className="mt-2 font-display text-xl font-semibold">{s.title}</h4>
            <p className="mt-2 max-w-prose text-sm text-muted-foreground">{s.body}</p>
          </InViewReveal>
        ))}
      </div>
    </div>
  );
}

function CascadeDemo() {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} className="h-80 w-full max-w-xl overflow-y-auto rounded-lg border border-border bg-background p-6">
      <p className="mb-64 text-sm text-muted-foreground">Scroll down: the stats cascade in with 60ms steps, every time they re-enter.</p>
      <div className="grid grid-cols-3 gap-3">
        {[
          ["4.2 h", "saved per manager / month"],
          ["94%", "auto-matched receipts"],
          ["3 days", "faster month-end close"],
        ].map(([n, l], i) => (
          <InViewReveal key={l} root={root} once={false} amount={0.6} delay={i * 0.06} preset="rise-blur" className="rounded-lg bg-card p-4 shadow-raised">
            <p className="font-display text-2xl font-semibold">{n}</p>
            <p className="text-xs text-muted-foreground">{l}</p>
          </InViewReveal>
        ))}
      </div>
      <div className="h-40" />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Feature story", description: "Sections rise 16px as they enter the scroll container, once.", render: () => <StoryDemo /> },
  { name: "Stat cascade (repeat)", description: "once=false and small delays: siblings cascade every time they come into view.", render: () => <CascadeDemo /> },
];
