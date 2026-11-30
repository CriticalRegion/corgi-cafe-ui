import { useState } from "react";
import { RotateCcwIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { Typewriter } from "@/registry/text/typewriter";
import type { Demo } from "@/registry/types";

function TerminalDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="rounded-lg border bg-card p-4 font-mono text-sm shadow-raised">
        <div className="flex gap-2">
          <span className="text-muted-foreground">~/ledgerline $</span>
          <Typewriter key={run} typeSpeed={45} cursor="block" hideCursorOnComplete>
            npx ledgerline migrate --env=staging
          </Typewriter>
        </div>
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={() => setRun((r) => r + 1)}>
        <RotateCcwIcon />
        Run again
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Rotating headline",
    description: "Types, pauses, deletes and types the next word. Screen readers hear every option once.",
    render: () => (
      <h1 className="max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Reconcile{" "}
        <Typewriter
          className="text-primary"
          words={["card payouts.", "bank feeds.", "vendor invoices.", "payroll runs."]}
        />
      </h1>
    ),
  },
  {
    name: "Terminal command",
    description: "Block cursor, hidden when typing completes.",
    render: () => <TerminalDemo />,
  },
  {
    name: "Assistant prompt placeholder",
    description: "Underscore cursor in a muted input-like surface.",
    render: () => (
      <div className="flex w-full max-w-lg items-center gap-3 rounded-xl border border-input bg-background px-4 py-3">
        <SparklesIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <Typewriter
          className="text-sm text-muted-foreground"
          cursor="underscore"
          typeSpeed={40}
          pauseDelay={2200}
          words={[
            "Summarise March spend by department",
            "Which invoices are over 30 days late?",
            "Draft a reminder to Northwind Supply",
          ]}
        />
      </div>
    ),
  },
];
