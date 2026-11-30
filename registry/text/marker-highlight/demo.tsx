import { useState } from "react";
import { Button } from "@/registry/actions/button";
import { MarkerHighlight } from "@/registry/text/marker-highlight";
import type { Demo } from "@/registry/types";

function ManualDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className="flex max-w-lg flex-col items-start gap-4">
      <p className="text-sm leading-relaxed">
        Clause 7.2: either party may terminate with{" "}
        <MarkerHighlight trigger="manual" active={on}>
          30 days' written notice
        </MarkerHighlight>
        , except during the{" "}
        <MarkerHighlight trigger="manual" active={on} delay={0.25}>
          initial 12-month term
        </MarkerHighlight>
        .
      </p>
      <Button variant="outline" size="sm" aria-pressed={on} onClick={() => setOn((v) => !v)}>
        {on ? "Clear key terms" : "Highlight key terms"}
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Hero phrase",
    description: "Draws once the phrase is in view. The highlight wraps cleanly across lines.",
    render: () => (
      <h1 className="max-w-2xl font-display text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
        Your team spends <MarkerHighlight delay={0.2}>11 hours a week</MarkerHighlight> chasing receipts.
      </h1>
    ),
  },
  {
    name: "Underline variant, staggered",
    render: () => (
      <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
        Approvals went from{" "}
        <MarkerHighlight variant="underline" className="text-foreground" delay={0.1}>
          4.2 days
        </MarkerHighlight>{" "}
        to{" "}
        <MarkerHighlight variant="underline" className="text-foreground" delay={0.6}>
          under 3 hours
        </MarkerHighlight>{" "}
        after Halvorsen Freight moved to policy-based routing.
      </p>
    ),
  },
  {
    name: "Controlled",
    description: "trigger=manual draws and erases with state, for highlighting matches or key terms.",
    render: () => <ManualDemo />,
  },
  {
    name: "Custom colour",
    description: "Any token works; mix it down so text stays readable.",
    render: () => (
      <p className="text-lg">
        Settlement is{" "}
        <MarkerHighlight trigger="mount" color="color-mix(in oklab, var(--success) 22%, transparent)">
          guaranteed by T+1
        </MarkerHighlight>{" "}
        for EUR and GBP.
      </p>
    ),
  },
];
