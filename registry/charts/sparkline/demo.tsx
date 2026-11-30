import { Sparkline } from "@/registry/charts/sparkline";
import type { Demo } from "@/registry/types";

const signups = [112, 118, 109, 124, 131, 128, 140, 152, 147, 163, 171, 169, 184, 196];
const latency = [212, 205, 219, 231, 244, 238, 262, 271, 266, 281, 290, 304];
const churn = [3.4, 3.3, 3.5, 3.1, 3.0, 2.9, 2.8, 2.9, 2.6, 2.5];
const flat = [48, 48, 49, 48, 48, 49, 48, 48];

const rows = [
  { name: "New signups", value: "196", change: "+75%", data: signups, label: "New signups, last 14 days, up 75 percent", invert: false },
  { name: "p95 latency", value: "304 ms", change: "+43%", data: latency, label: "p95 latency, last 12 hours, up 43 percent (worse)", invert: true },
  { name: "Monthly churn", value: "2.5%", change: "-26%", data: churn, label: "Monthly churn, last 10 months, down 26 percent (better)", invert: true },
  { name: "Active seats", value: "48", change: "0%", data: flat, label: "Active seats, last 8 weeks, flat", invert: false },
];

export const demos: Demo[] = [
  {
    name: "In a metrics table",
    description: "Colour follows direction; invert flips it for metrics where lower is better.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-raised">
        <table className="w-full text-sm">
          <caption className="sr-only">Key metrics with trend</caption>
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th scope="col" className="px-4 py-2.5 font-medium">Metric</th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">Latest</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">{r.name}</th>
                <td className="px-4 py-3 text-right tabular-nums text-foreground">
                  {r.value} <span className="ml-1 text-xs text-muted-foreground">{r.change}</span>
                </td>
                <td className="px-4 py-2">
                  <Sparkline data={r.data} label={r.label} invert={r.invert} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    name: "Variants and sizes",
    description: "Line, area and bar. Size it with width and height classes; it scales without redrawing.",
    render: () => (
      <div className="flex flex-wrap items-end gap-8">
        {(["line", "area", "bar"] as const).map((v) => (
          <figure key={v} className="grid gap-2">
            <Sparkline data={signups} variant={v} label={`New signups, ${v} variant`} className="h-10 w-32" />
            <figcaption className="text-xs capitalize text-muted-foreground">{v}</figcaption>
          </figure>
        ))}
        <figure className="grid gap-2">
          <Sparkline data={signups} variant="area" tone="primary" label="New signups, brand colour" className="h-14 w-48" />
          <figcaption className="text-xs text-muted-foreground">Brand tone, larger</figcaption>
        </figure>
      </div>
    ),
  },
];
