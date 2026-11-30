import { useState } from "react";
import { AreaChart } from "@/registry/charts/area-chart";
import type { Demo } from "@/registry/types";

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const usdK = (n: number) => `$${n / 1000}k`;

const revenue = [
  { month: "Jan", subscriptions: 38200, usage: 9400 },
  { month: "Feb", subscriptions: 41800, usage: 10100 },
  { month: "Mar", subscriptions: 43900, usage: 12800 },
  { month: "Apr", subscriptions: 47500, usage: 11900 },
  { month: "May", subscriptions: 52100, usage: 14600 },
  { month: "Jun", subscriptions: 55800, usage: 16200 },
  { month: "Jul", subscriptions: 58400, usage: 15700 },
  { month: "Aug", subscriptions: 61900, usage: 18900 },
  { month: "Sep", subscriptions: 66300, usage: 21400 },
  { month: "Oct", subscriptions: 70800, usage: 22800 },
];

const latency = Array.from({ length: 24 }, (_, h) => ({
  hour: `${String(h).padStart(2, "0")}:00`,
  p95: Math.round(182 + 46 * Math.sin((h - 6) / 3.8) + (h === 14 ? 74 : 0) + ((h * 37) % 11)),
}));

function RangeDemo() {
  const [range, setRange] = useState<"6m" | "10m">("10m");
  const data = range === "6m" ? revenue.slice(-6) : revenue;
  return (
    <div className="w-full max-w-2xl">
      <AreaChart
        title="Recurring revenue"
        description="Monthly, Northwind Freight, 2026"
        data={data}
        index="month"
        series={[
          { key: "subscriptions", label: "Subscriptions" },
          { key: "usage", label: "Metered usage" },
        ]}
        stacked
        valueFormatter={usd}
        tickFormatter={usdK}
        xLabel="Month (2026)"
        yLabel="Revenue (USD)"
        actions={
          <select
            aria-label="Date range"
            value={range}
            onChange={(e) => setRange(e.target.value as "6m" | "10m")}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <option value="6m">Last 6 months</option>
            <option value="10m">Year to date</option>
          </select>
        }
      />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Stacked area with range select",
    description: "Two series stacked, axis titles with units, and a View data table for screen readers and checking numbers.",
    layout: "padded",
    render: () => <RangeDemo />,
  },
  {
    name: "Line variant, single series",
    description: "Line-only for a spiky metric. Fixed y domain so the baseline is honest.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <AreaChart
          title="API latency, p95"
          description="api.northwind.example, last 24 hours (UTC)"
          data={latency}
          index="hour"
          series={[{ key: "p95", label: "p95 latency", color: "var(--chart-2)" }]}
          variant="line"
          curve="monotone"
          valueFormatter={(n) => `${n} ms`}
          xLabel="Hour (UTC)"
          yLabel="Latency (ms)"
          yDomain={[0, 400]}
        />
      </div>
    ),
  },
  {
    name: "Loading",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <AreaChart title="Recurring revenue" description="Monthly, Northwind Freight, 2026" data={revenue} index="month" series={[{ key: "subscriptions", label: "Subscriptions" }]} loading />
      </div>
    ),
  },
  {
    name: "Empty",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <AreaChart
          title="Recurring revenue"
          description="Monthly, Northwind Freight, 2026"
          data={[]}
          index="month"
          series={[{ key: "subscriptions", label: "Subscriptions" }]}
          emptyMessage="No invoices in this period"
        />
      </div>
    ),
  },
];
