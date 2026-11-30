import { CheckIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { BorderBeam } from "@/registry/backgrounds/border-beam";
import type { Demo } from "@/registry/types";

const plans = [
  { name: "Starter", price: "$0", note: "1 entity · 500 transactions", featured: false },
  { name: "Growth", price: "$240", note: "5 entities · unlimited transactions", featured: true },
  { name: "Scale", price: "$480", note: "Unlimited entities · SSO · audit log", featured: false },
];

export const demos: Demo[] = [
  {
    name: "One featured plan",
    description: "The beam marks the single recommended card; the others stay plain.",
    layout: "padded",
    render: () => (
      <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
        {plans.map((p) => (
          <div key={p.name} className="relative flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-raised">
            {p.featured && <BorderBeam />}
            <div className="flex items-center justify-between">
              <p className="font-medium">{p.name}</p>
              {p.featured && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Most teams</span>
              )}
            </div>
            <p className="font-display text-3xl font-semibold">
              {p.price}
              <span className="text-sm font-normal text-muted-foreground"> / month</span>
            </p>
            <p className="flex gap-2 text-sm text-muted-foreground">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              {p.note}
            </p>
            <Button variant={p.featured ? "default" : "outline"} className="mt-auto">
              Choose {p.name}
            </Button>
          </div>
        ))}
      </div>
    ),
  },
  {
    name: "Two beams out of phase",
    description: "A second, reversed beam with a delay, on a highlighted input.",
    render: () => (
      <div className="relative w-full max-w-md rounded-xl border bg-card p-1.5">
        <BorderBeam duration={6} size={60} />
        <BorderBeam duration={6} size={60} reverse delay={3} />
        <input
          aria-label="Ask about your spend"
          placeholder="Ask about your spend, e.g. top 5 vendors in May"
          className="w-full rounded-lg bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
    ),
  },
];
