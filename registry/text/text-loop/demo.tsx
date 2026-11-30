import { TextLoop } from "@/registry/text/text-loop";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Headline with rotating noun",
    description: "Width is reserved for the longest word, so the centred line never jumps. Hover to pause.",
    render: () => (
      <h1 className="text-center font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Payments for{" "}
        <TextLoop className="text-primary">
          {["marketplaces", "SaaS", "nonprofits", "clinics"]}
        </TextLoop>
      </h1>
    ),
  },
  {
    name: "Inline status",
    description: "Small rotating hint inside a sentence, rolling downward.",
    render: () => (
      <p className="text-sm text-muted-foreground">
        Last synced from{" "}
        <TextLoop direction="down" interval={2} className="font-medium text-foreground">
          {["Chase ••4471", "Stripe balance", "Wise EUR", "Mercury ••0928"]}
        </TextLoop>
      </p>
    ),
  },
  {
    name: "Rotating badge",
    description: "Items can be elements. Pass srLabel when they are not plain strings.",
    render: () => (
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">Now hiring</span>
        <TextLoop srLabel="Staff engineer, Product designer or Support lead" reserveWidth>
          <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-medium text-info">Staff engineer</span>
          <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">Product designer</span>
          <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning">Support lead</span>
        </TextLoop>
      </div>
    ),
  },
];
