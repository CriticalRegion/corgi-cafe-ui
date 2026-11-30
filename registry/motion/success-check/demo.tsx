import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { SuccessCheck } from "@/registry/motion/success-check";
import type { Demo } from "@/registry/types";

function PaymentDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-80 flex-col items-center rounded-xl border border-border bg-card p-6 text-center">
      <SuccessCheck replayKey={run} size={64} label="" />
      <h3 className="mt-4 font-display text-lg font-semibold">Payment received</h3>
      <p className="mt-1 text-sm text-muted-foreground">$1,240.00 from Northwind Traders for INV-2041. Receipt sent to accounts@northwind.co.</p>
      <Button variant="ghost" size="sm" className="mt-4" onClick={() => setRun((r) => r + 1)}>
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  );
}

function ErrorDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-80 items-start gap-3 rounded-lg border border-border bg-card p-4">
      <SuccessCheck variant="error" size={36} replayKey={run} label="" />
      <div className="text-sm">
        <p className="font-medium">Card declined</p>
        <p className="text-muted-foreground">The bank declined the Visa ending 4242 (insufficient funds).</p>
        <Button variant="link" size="sm" className="mt-1 h-auto" onClick={() => setRun((r) => r + 1)}>
          Replay
        </Button>
      </div>
    </div>
  );
}

function InlineDemo() {
  const [done, setDone] = useState<string[]>([]);
  const steps = ["Verify email", "Connect bank account", "Invite your accountant"];
  return (
    <ul className="w-72 space-y-2">
      {steps.map((s) => {
        const isDone = done.includes(s);
        return (
          <li key={s}>
            <button
              type="button"
              aria-pressed={isDone}
              onClick={() => setDone((d) => (isDone ? d.filter((x) => x !== s) : [...d, s]))}
              className="flex w-full cursor-pointer items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-left text-sm outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
            >
              {isDone ? <SuccessCheck size={20} strokeWidth={4} label="" /> : <span className="size-5 rounded-full border-2 border-border" />}
              <span className={isDone ? "text-muted-foreground line-through" : ""}>{s}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export const demos: Demo[] = [
  { name: "Payment confirmation", description: "The ring sweeps, then the tick draws. Replay to watch again.", render: () => <PaymentDemo /> },
  { name: "Error cross", description: "Same mark for failure, in the destructive token.", render: () => <ErrorDemo /> },
  { name: "Checklist ticks", description: "Small size inline. Click a step to complete it.", render: () => <InlineDemo /> },
];
