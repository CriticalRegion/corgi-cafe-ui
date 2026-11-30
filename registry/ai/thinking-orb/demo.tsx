import { useEffect, useState } from "react";
import { ThinkingOrb } from "@/registry/ai/thinking-orb";
import type { Demo } from "@/registry/types";

const steps = ["Reading the tenancy agreement (14 pages)", "Comparing clause 7.2 with the Housing Act 1988", "Drafting a reply to Harlow Lettings"];

function Run() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % (steps.length + 1)), 2200); return () => clearInterval(t); }, []);
  return (
    <div className="w-96 rounded-xl border border-border bg-card p-5">
      <ThinkingOrb state={i === steps.length ? "done" : "thinking"} label={i === steps.length ? "Draft ready: 3 points to raise, 1 deadline (14 March)" : steps[i]} />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Agent working through steps", description: "The label names the step; the ring settles when done.", render: () => <Run /> },
  {
    name: "States",
    render: () => (
      <div className="flex flex-col gap-4">
        <ThinkingOrb label="Searching 3 inboxes" />
        <ThinkingOrb state="done" label="Found 12 receipts for March" />
        <ThinkingOrb state="error" label="Gmail stopped responding. Your draft is saved; try again in a minute." />
        <ThinkingOrb size={18} dots={8} label="Thinking" />
      </div>
    ),
  },
];
