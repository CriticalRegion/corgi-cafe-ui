import { useState } from "react";
import { SliderField } from "@/registry/forms/slider";
import type { Demo } from "@/registry/types";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

function BudgetDemo() {
  const [value, setValue] = useState(4500);
  return (
    <div className="flex flex-col gap-3">
      <SliderField
        label="Monthly ad budget"
        min={500}
        max={10000}
        step={250}
        value={value}
        onValueChange={(v) => setValue(v as number)}
        formatValue={([v]) => money(v!)}
        marks={[2500, 5000, 7500]}
        hint="Campaigns pause when the budget is spent."
      />
      <p className="text-xs text-muted-foreground tabular-nums">
        About {Math.round(value / 2.4).toLocaleString("en-US")} clicks at a $2.40 average cost per click.
      </p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Single value",
    description: "Arrow keys step by 250, Page Up/Down by 10 steps, Home and End jump to the ends.",
    render: () => (
      <div className="w-96 max-w-full">
        <BudgetDemo />
      </div>
    ),
  },
  {
    name: "Price range",
    description: "Two thumbs with their own accessible names; they cannot cross.",
    render: () => (
      <div className="w-96 max-w-full">
        <SliderField
          label="Price range"
          min={0}
          max={1200}
          step={10}
          defaultValue={[180, 640]}
          thumbLabels={["Minimum price", "Maximum price"]}
          formatValue={([lo, hi]) => `${money(lo!)} to ${money(hi!)}`}
        />
      </div>
    ),
  },
  {
    name: "Disabled and error",
    render: () => (
      <div className="flex w-96 max-w-full flex-col gap-6">
        <SliderField label="Retention (days)" disabled defaultValue={30} min={7} max={365} hint="Locked by your compliance policy." formatValue={([v]) => `${v} days`} />
        <SliderField
          label="Concurrent builds"
          defaultValue={24}
          min={1}
          max={32}
          formatValue={([v]) => `${v} builds`}
          error="Your plan allows 16 concurrent builds. Upgrade to Team for 32."
        />
      </div>
    ),
  },
];
