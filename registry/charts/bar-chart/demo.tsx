import { BarChart } from "@/registry/charts/bar-chart";
import type { Demo } from "@/registry/types";

const orders = [
  { week: "W36", web: 1840, mobile: 1210 },
  { week: "W37", web: 1920, mobile: 1380 },
  { week: "W38", web: 1765, mobile: 1494 },
  { week: "W39", web: 2010, mobile: 1602 },
  { week: "W40", web: 2145, mobile: 1788 },
  { week: "W41", web: 2090, mobile: 1931 },
];

const regions = [
  { region: "Hamburg depot", onTime: 94.2 },
  { region: "Rotterdam hub", onTime: 91.7 },
  { region: "Antwerp cross-dock", onTime: 88.4 },
  { region: "Lyon-Saint-Exupéry", onTime: 83.9 },
  { region: "Milan Malpensa", onTime: 79.5 },
  { region: "Barcelona El Prat", onTime: 76.1 },
];

const pct = (n: number) => `${n.toFixed(1)}%`;

export const demos: Demo[] = [
  {
    name: "Grouped columns",
    description: "Two channels side by side, axis titles carry the unit.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <BarChart
          title="Orders per week"
          description="Web checkout vs mobile app, weeks 36 to 41"
          data={orders}
          index="week"
          series={[
            { key: "web", label: "Web checkout" },
            { key: "mobile", label: "Mobile app" },
          ]}
          categoryLabel="ISO week"
          valueLabel="Orders"
        />
      </div>
    ),
  },
  {
    name: "Horizontal, long labels",
    description: "Switch to horizontal when category names are long. The value axis still starts at zero.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <BarChart
          title="On-time delivery by depot"
          description="Share of parcels delivered inside the promised window, Q3"
          data={regions}
          index="region"
          series={[{ key: "onTime", label: "On-time delivery", color: "var(--chart-2)" }]}
          layout="horizontal"
          categoryWidth={150}
          valueFormatter={pct}
          tickFormatter={(n) => `${n}%`}
          valueLabel="On-time delivery (%)"
          height={300}
        />
      </div>
    ),
  },
  {
    name: "Stacked",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <BarChart
          title="Support tickets by priority"
          description="Opened per week"
          data={[
            { week: "W36", urgent: 14, normal: 88, low: 41 },
            { week: "W37", urgent: 9, normal: 94, low: 38 },
            { week: "W38", urgent: 22, normal: 101, low: 45 },
            { week: "W39", urgent: 11, normal: 83, low: 52 },
            { week: "W40", urgent: 7, normal: 79, low: 47 },
          ]}
          index="week"
          series={[
            { key: "urgent", label: "Urgent", color: "var(--chart-5)" },
            { key: "normal", label: "Normal", color: "var(--chart-1)" },
            { key: "low", label: "Low", color: "var(--chart-3)" },
          ]}
          stacked
          categoryLabel="ISO week"
          valueLabel="Tickets opened"
        />
      </div>
    ),
  },
  {
    name: "Loading and empty",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
        <BarChart title="Orders per week" description="Loading" data={orders} index="week" series={[{ key: "web", label: "Web" }]} loading height={180} />
        <BarChart title="Orders per week" description="Filtered to Reykjavik" data={[]} index="week" series={[{ key: "web", label: "Web" }]} height={180} emptyMessage="No orders for this depot" />
      </div>
    ),
  },
];
