import { DonutChart } from "@/registry/charts/donut-chart";
import type { Demo } from "@/registry/types";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

const spend = [
  { name: "Cloud compute", value: 18420 },
  { name: "Data storage", value: 7260 },
  { name: "Observability", value: 4980 },
  { name: "CDN and bandwidth", value: 3115 },
  { name: "Support plans", value: 1840 },
];

export const demos: Demo[] = [
  {
    name: "Spend by service",
    description: "Ring with total in the centre; hover or focus a legend row to isolate its slice and see its value.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <DonutChart
          title="Cloud spend by service"
          description="October 2026, all environments"
          data={spend}
          valueFormatter={usd}
          centerLabel="Total spend"
        />
      </div>
    ),
  },
  {
    name: "Two slices, custom colours",
    description: "Semantic colours when the slices mean pass and fail.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <DonutChart
          title="Build results"
          description="main branch, last 30 days"
          data={[
            { name: "Passed", value: 412, color: "var(--success)" },
            { name: "Failed", value: 37, color: "var(--destructive)" },
          ]}
          centerLabel="Builds"
          size={176}
        />
      </div>
    ),
  },
  {
    name: "Loading and empty",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <DonutChart title="Cloud spend by service" description="Loading" data={spend} loading size={150} />
        <DonutChart title="Cloud spend by service" description="November 2026" data={[]} emptyMessage="No billing data yet" size={150} />
      </div>
    ),
  },
];
