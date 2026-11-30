import { useEffect, useState } from "react";
import { ProgressMeter } from "@/registry/charts/progress-meter";
import type { Demo } from "@/registry/types";

function Upload() {
  const [pct, setPct] = useState(12);
  useEffect(() => {
    const t = window.setInterval(() => setPct((p) => (p >= 100 ? 12 : Math.min(100, p + 11))), 1100);
    return () => window.clearInterval(t);
  }, []);
  return (
    <ProgressMeter
      label="Uploading q3-financials.xlsx"
      value={pct}
      tone="primary"
      description={pct >= 100 ? "Upload complete" : `${((pct / 100) * 18.4).toFixed(1)} MB of 18.4 MB`}
    />
  );
}

export const demos: Demo[] = [
  {
    name: "Quota meters with thresholds",
    description: "Auto tone turns warning at 80% and danger at 95%, so the colour itself says when to act.",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-md gap-5 rounded-xl border border-border bg-card p-5 shadow-raised">
        <ProgressMeter label="API requests" value={412_000} max={1_000_000} valueLabel="412k / 1M" description="Resets 1 December" />
        <ProgressMeter label="Storage" value={84.2} max={100} valueLabel="84.2 GB of 100 GB" description="Upgrade before you reach the limit" />
        <ProgressMeter label="Team seats" value={25} max={25} valueLabel="25 of 25 seats" description="No seats left. Invitations are paused." />
      </div>
    ),
  },
  {
    name: "Task progress",
    description: "Determinate with live updates, plus indeterminate when the end is unknown.",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-md gap-5">
        <Upload />
        <ProgressMeter label="Reindexing 2.1M documents" value={null} tone="neutral" description="This can take a few minutes" />
        <ProgressMeter label="Migration complete" value={100} tone="success" />
      </div>
    ),
  },
  {
    name: "Ring",
    layout: "padded",
    render: () => (
      <div className="flex flex-wrap items-start gap-8">
        <ProgressMeter variant="ring" label="Onboarding" value={60} tone="primary" description="3 of 5 steps" />
        <ProgressMeter variant="ring" label="Disk usage" value={91} />
        <ProgressMeter variant="ring" label="Test coverage" value={96.4} tone="success" size={80} />
      </div>
    ),
  },
];
