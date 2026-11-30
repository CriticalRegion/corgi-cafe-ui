import { useRef } from "react";
import { ScrollProgress } from "@/registry/motion/scroll-progress";
import type { Demo } from "@/registry/types";

const paragraphs = [
  "When we moved invoicing off the monolith, the plan was a two-week cut-over. It took eleven. Most of that time went into one question: what does 'paid' actually mean?",
  "In the old system an invoice was paid when a payment row existed. In the new one, a payment can be pending, captured, partially refunded or disputed, and finance wanted each of those to show up differently on the ledger.",
  "We settled on a single derived status, recomputed from events, never stored. That made backfills slow (about 40 minutes for 3.2 million invoices) but it removed an entire class of drift bugs.",
  "The second lesson was about time zones. An invoice due 'on the 31st' is due at a different instant in Auckland and in Honolulu. We now store due dates as a local date plus the customer's zone and compute the instant at read time.",
  "Third: idempotency keys on every write. Our payment provider retries webhooks up to 16 times over three days; without keys we double-applied 0.4% of refunds in the first week.",
  "If we did it again, we would ship the event log first and the UI second. The UI was never the hard part.",
];

function Article({ withRing }: { withRing?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="relative w-full max-w-xl overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative flex items-center gap-3 border-b border-border px-4 py-2">
        <p className="flex-1 truncate text-sm font-medium">Eleven weeks to move invoicing</p>
        {withRing && <ScrollProgress container={ref} variant="ring" label="Article progress" />}
        {!withRing && <ScrollProgress container={ref} className="absolute inset-x-0 -bottom-px" />}
      </div>
      <div ref={ref} className="h-80 space-y-4 overflow-y-auto px-6 py-5 text-sm leading-relaxed">
        <p className="text-xs text-muted-foreground">Engineering blog · Ana Duarte · 6 min read</p>
        {paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <h4 className="pt-2 font-display text-base font-semibold">Appendix: the numbers</h4>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>3.2 million invoices migrated, 0 lost, 41 corrected by hand</li>
          <li>Backfill time: 40 minutes, down from 6 hours after batching</li>
          <li>Webhook retries absorbed in the first month: 18,904</li>
          <li>Support tickets about invoice status: down 63% quarter on quarter</li>
        </ul>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Reading bar", description: "A 2px bar under the header tracks scroll inside the article.", render: () => <Article /> },
  { name: "Progress ring", description: "A compact ring with percentage, for headers with no room for a full-width bar.", render: () => <Article withRing /> },
];
