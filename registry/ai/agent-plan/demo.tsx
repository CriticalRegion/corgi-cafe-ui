import { useEffect, useState } from "react";
import { PlayIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { AgentPlan, PlanChips, type PlanStep, type StepStatus } from "@/registry/ai/agent-plan";
import type { Demo } from "@/registry/types";

const STEPS: Omit<PlanStep, "status">[] = [
  { id: "read", label: "Read the failing test output", meta: "0.8s" },
  {
    id: "search",
    label: "Search the codebase for the postcode validator",
    meta: "1.6s",
    children: <PlanChips items={["lib/validate.ts", "app/checkout/form.tsx", "app/checkout/form.test.ts"]} />,
  },
  { id: "patch", label: "Patch isPostcode to trim whitespace", description: "One-line change; the regex already handles the optional space.", meta: "3.1s" },
  { id: "test", label: "Run the checkout test suite", meta: "4.4s" },
  { id: "pr", label: "Open a pull request", meta: "1.2s" },
];

function LiveDemo() {
  const [run, setRun] = useState(0);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
    const id = setInterval(() => setIndex((i) => (i > STEPS.length ? i : i + 1)), 1300);
    return () => clearInterval(id);
  }, [run]);
  const steps: PlanStep[] = STEPS.map((s, i) => {
    const status: StepStatus = i < index ? "done" : i === index ? "active" : "pending";
    return { ...s, status, meta: status === "done" ? s.meta : undefined };
  });
  return (
    <div className="w-full max-w-lg space-y-3">
      <AgentPlan title="Fix the failing postcode test" steps={steps} />
      <Button size="sm" variant="outline" onClick={() => setRun((r) => r + 1)}>
        <PlayIcon />
        Replay
      </Button>
    </div>
  );
}

const FAILED: PlanStep[] = [
  { id: "1", label: "Export November invoices from Stripe", status: "done", meta: "6.2s" },
  { id: "2", label: "Match payouts to bank transactions", status: "done", meta: "11s", description: "412 of 418 matched automatically." },
  {
    id: "3",
    label: "Post journal entries to Xero",
    status: "failed",
    meta: "2.0s",
    description: "Xero rejected the batch: account 4010 (Sales EU) is archived. Unarchive it or map EU sales to another account, then resume.",
  },
  { id: "4", label: "Email the close summary to finance@lindqvist.studio", status: "pending" },
];

export const demos: Demo[] = [
  {
    name: "Running plan",
    description: "Steps advance on a timer; the active step spins, done steps record their time.",
    layout: "padded",
    render: () => <LiveDemo />,
  },
  {
    name: "Stopped on a failure",
    description: "The failed step says why and what unblocks it; later steps stay pending.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-lg">
        <AgentPlan title="Close the November books" steps={FAILED} />
      </div>
    ),
  },
  {
    name: "Finished, collapsed",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-lg">
        <AgentPlan
          title="Research: EU AI Act obligations for a support chatbot"
          defaultOpen={false}
          steps={[
            { id: "a", label: "Search official sources", status: "done" },
            { id: "b", label: "Read Articles 50 and 52", status: "done" },
            { id: "c", label: "Check national guidance", status: "skipped" },
            { id: "d", label: "Write the summary", status: "done" },
          ]}
        />
      </div>
    ),
  },
];
