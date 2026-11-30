import { StarIcon } from "lucide-react";
import { Marquee } from "@/registry/motion/marquee";
import type { Demo } from "@/registry/types";

const customers = ["Northwind", "Halcyon Labs", "Bergamo & Co", "Tidewater", "Kestrel Freight", "Oakline Health", "Parcel North", "Lumen Credit"];

const reviews = [
  { name: "Priya Raman", role: "CFO, Halcyon Labs", text: "Month-end went from nine days to two. The auto-matching alone paid for it." },
  { name: "Tomás Ibarra", role: "Ops lead, Kestrel Freight", text: "Drivers snap receipts at the pump and I never chase them again." },
  { name: "Mei Takahashi", role: "Controller, Oakline Health", text: "Audit prep used to be a week of spreadsheets. Now it is an export." },
  { name: "Daniel Okafor", role: "Founder, Parcel North", text: "We issued 40 cards in an afternoon with limits per team." },
  { name: "Lena Fischer", role: "Finance, Bergamo & Co", text: "Multi-currency payouts finally reconcile without manual FX notes." },
];

function Review({ r }: { r: (typeof reviews)[number] }) {
  return (
    <figure className="w-72 shrink-0 rounded-lg border border-border bg-card p-4">
      <div className="flex gap-0.5 text-warning" aria-label="5 out of 5 stars">
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className="size-3.5 fill-current" aria-hidden />
        ))}
      </div>
      <blockquote className="mt-2 text-sm">{r.text}</blockquote>
      <figcaption className="mt-3 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{r.name}</span> · {r.role}
      </figcaption>
    </figure>
  );
}

export const demos: Demo[] = [
  {
    name: "Logo strip",
    description: "Hover or tab into it to pause. Wordmarks in muted foreground so they read as social proof, not decoration.",
    render: () => (
      <Marquee label="Customers" duration={30} gap="3rem" className="w-full max-w-3xl">
        {customers.map((c) => (
          <span key={c} className="font-display text-lg font-semibold whitespace-nowrap text-muted-foreground">
            {c}
          </span>
        ))}
      </Marquee>
    ),
  },
  {
    name: "Testimonials, two rows",
    description: "Opposite directions at different speeds, with a pause button for readers.",
    render: () => (
      <div className="w-full max-w-4xl space-y-2">
        <Marquee label="Customer reviews" duration={50} controls>
          {reviews.map((r) => (
            <Review key={r.name} r={r} />
          ))}
        </Marquee>
        <Marquee label="More customer reviews" duration={60} reverse>
          {[...reviews].reverse().map((r) => (
            <Review key={r.name} r={r} />
          ))}
        </Marquee>
      </div>
    ),
  },
  {
    name: "Vertical",
    description: "A vertical column for a hero side panel.",
    render: () => (
      <Marquee label="Recent payouts" vertical duration={20} className="h-72 w-64">
        {["$4,180.00 · Northwind", "$12,400.00 · Tidewater", "$860.00 · Lumen Credit", "$18,420.55 · Halcyon Labs", "$129.50 · Parcel North"].map((p) => (
          <div key={p} className="rounded-md bg-muted px-3 py-2 font-mono text-sm tabular-nums">
            {p}
          </div>
        ))}
      </Marquee>
    ),
  },
];
