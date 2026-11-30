import { useEffect, useState } from "react";
import { CheckIcon, LoaderCircleIcon } from "lucide-react";
import { TextShimmer } from "@/registry/text/text-shimmer";
import type { Demo } from "@/registry/types";

const steps = ["Reading 3 attached PDFs", "Matching line items to PO-2291", "Checking tax codes", "Drafting the summary"];

function AgentSteps() {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (current >= steps.length) return;
    const t = window.setTimeout(() => setCurrent((c) => c + 1), 1800);
    return () => window.clearTimeout(t);
  }, [current]);
  return (
    <ol className="flex w-full max-w-sm flex-col gap-2.5 text-sm">
      {steps.map((step, i) => (
        <li key={step} className="flex items-center gap-2.5">
          {i < current ? (
            <CheckIcon className="size-4 text-success" aria-hidden="true" />
          ) : i === current ? (
            <LoaderCircleIcon className="size-4 animate-spin text-muted-foreground motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <span className="mx-1.5 size-1 rounded-full bg-border" aria-hidden="true" />
          )}
          {i === current ? (
            <TextShimmer>{`${step}…`}</TextShimmer>
          ) : (
            <span className={i < current ? "text-foreground" : "text-muted-foreground/70"}>{step}</span>
          )}
        </li>
      ))}
      {current >= steps.length && (
        <li>
          <button type="button" className="text-xs font-medium text-primary underline-offset-4 hover:underline" onClick={() => setCurrent(0)}>
            Run again
          </button>
        </li>
      )}
    </ol>
  );
}

export const demos: Demo[] = [
  {
    name: "Thinking label",
    render: () => <TextShimmer className="text-sm font-medium">Thinking about your Q3 forecast…</TextShimmer>,
  },
  {
    name: "Agent steps",
    description: "Only the step in progress shimmers; finished steps settle into plain text.",
    render: () => <AgentSteps />,
  },
  {
    name: "Large, slower",
    description: "Longer duration and a narrower band for display sizes.",
    render: () => (
      <TextShimmer as="h2" status={false} duration={3} spread={1} className="font-display text-4xl font-semibold tracking-tight">
        Generating your report
      </TextShimmer>
    ),
  },
];
