import { useEffect, useRef } from "react";
import { Button } from "@/registry/actions/button";
import { ToastStack, useToastStack, type Toast } from "@/registry/motion/toast-stack";
import type { Demo } from "@/registry/types";

const samples: Omit<Toast, "id">[] = [
  { title: "Invoice INV-2041 sent", description: "Emailed to finance@northwind.co", tone: "success" },
  { title: "Payout scheduled", description: "$18,420.55 lands Friday 13 Dec" },
  { title: "Card declined", description: "Visa ending 4242: insufficient funds", tone: "error", duration: 0 },
  { title: "3 receipts matched", description: "Uber, Pret A Manger, Deutsche Bahn", tone: "success" },
  { title: "Export ready", description: "transactions-nov.csv (2.4 MB)" },
];

function StackDemo({ seed = 0 }: { seed?: number }) {
  const { toasts, push, dismiss, clear } = useToastStack();
  const n = useRef(0);
  useEffect(() => {
    for (let i = 0; i < seed; i++) push({ ...samples[i], duration: 0 });
  }, [seed, push]);
  return (
    <div className="relative h-[26rem] w-full max-w-2xl overflow-hidden rounded-lg border border-dashed border-border bg-background">
      <div className="flex flex-wrap gap-2 p-4">
        <Button
          size="sm"
          onClick={() => {
            push(samples[n.current % samples.length]);
            n.current++;
          }}
        >
          Add notification
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => push({ title: "Draft deleted", description: "Q4 board update", duration: 8000, action: { label: "Undo", onClick: () => push({ title: "Draft restored", tone: "success" }) } })}
        >
          With undo action
        </Button>
        <Button size="sm" variant="ghost" onClick={clear}>
          Clear all
        </Button>
      </div>
      <p className="px-4 text-xs text-muted-foreground">Hover the stack to fan it out (timers pause). Swipe a toast right to dismiss.</p>
      <ToastStack toasts={toasts} onDismiss={dismiss} position="absolute" />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Notification stack", description: "Click Add a few times. New toasts spring in at the front; older ones tuck behind.", render: () => <StackDemo /> },
  { name: "Pre-filled stack", description: "Four sticky toasts, to show the collapsed pile at rest.", render: () => <StackDemo seed={4} /> },
];
