import { useState } from "react";
import { BarList, type BarListItem } from "@/registry/charts/bar-list";
import type { Demo } from "@/registry/types";

const pages: BarListItem[] = [
  { name: "/docs/getting-started", value: 12840, href: "https://example.com/docs/getting-started" },
  { name: "/pricing", value: 9215, href: "https://example.com/pricing" },
  { name: "/blog/launch-week-recap", value: 6730, href: "https://example.com/blog/launch-week-recap" },
  { name: "/changelog", value: 3402, href: "https://example.com/changelog" },
  { name: "/customers/northwind-freight", value: 1186, href: "https://example.com/customers/northwind-freight" },
];

const countries: BarListItem[] = [
  { name: "United States", value: 4820, detail: "Top city: Austin" },
  { name: "Germany", value: 2315, detail: "Top city: Hamburg" },
  { name: "India", value: 1976, detail: "Top city: Pune" },
  { name: "Brazil", value: 1108, detail: "Top city: Curitiba" },
  { name: "Japan", value: 742, detail: "Top city: Fukuoka" },
];

function Selectable() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="grid w-full max-w-md gap-3">
      <BarList label="Visitors by country" data={countries} showShare onItemSelect={(i) => setPicked(i.name)} />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {picked ? `Filtering dashboard to ${picked}` : "Select a country to filter the dashboard"}
      </p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Top pages",
    description: "Ranked, linkable rows. The bar is a quiet background so the label stays readable at any width.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-raised">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-display text-sm font-semibold text-foreground">Top pages</h3>
          <span className="text-xs text-muted-foreground">Visitors, last 7 days</span>
        </div>
        <BarList label="Top pages by visitors" data={pages} />
      </div>
    ),
  },
  {
    name: "Selectable with share",
    description: "Rows become buttons when onItemSelect is set; share-of-total sits beside the value.",
    layout: "padded",
    render: () => <Selectable />,
  },
  {
    name: "Loading and empty",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-md gap-6">
        <BarList label="Top pages by visitors" data={[]} loading />
        <BarList label="Top pages by visitors" data={[]} emptyMessage="No page views in this range" />
      </div>
    ),
  },
];
