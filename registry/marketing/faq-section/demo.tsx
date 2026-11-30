import { MessageCircleIcon } from "lucide-react";
import { FaqSection, type FaqItem } from "@/registry/marketing/faq-section";
import type { Demo } from "@/registry/types";

const saas: FaqItem[] = [
  {
    question: "Does Tally replace Xero or QuickBooks?",
    answer:
      "No. Tally sits on top of your ledger. It reads your chart of accounts and bank feeds, then writes matches and journals back, so your accountant keeps working where they already do.",
  },
  {
    question: "How long does setup take?",
    answer:
      "Most teams connect their ledger and banks in under an hour. The first historical match runs overnight; on average it pairs 90% of the last 12 months of lines by the next morning.",
  },
  {
    question: "What happens to our data if we cancel?",
    answer: "You keep read-only access for 90 days and can export every match, note and approval as CSV or PDF. After that we delete it within 30 days and email you a certificate.",
  },
  {
    question: "Do auditors need a paid seat?",
    answer: "No. Auditor and external accountant seats are free and read-only on every plan, including Starter.",
  },
  {
    question: "Is there a discount for non-profits?",
    answer: "Yes, 40% off Team for registered charities and non-profits. Email pricing@tally.finance with your registration number.",
  },
];

const shop: FaqItem[] = [
  { question: "When will my order ship?", answer: "Orders placed before 1pm GMT on weekdays leave our Bristol studio the same day. UK delivery is 1-2 working days; EU is 3-5." },
  { question: "Are the glazes food and dishwasher safe?", answer: "Yes. Every glaze is lead-free and tested to EN 1388. Hand-washing keeps the speckle finish brighter for longer." },
  { question: "Can I return a piece?", answer: "Within 30 days, unused, in its original box. Returns are free in the UK; we email a prepaid label." },
];

export const demos: Demo[] = [
  {
    name: "SaaS, with contact card",
    description: "Single-open accordion; the first answer is open on load.",
    layout: "full",
    render: () => (
      <FaqSection
        description="The things finance teams ask on the first call."
        items={saas}
        defaultOpen={0}
        contact={
          <>
            <p className="flex items-center gap-2 font-medium text-foreground">
              <MessageCircleIcon className="size-4" aria-hidden="true" /> Still deciding?
            </p>
            <p className="mt-1 text-muted-foreground">
              Ask a product accountant on chat, weekdays 8am to 8pm GMT. Median reply: 4 minutes.
            </p>
            <a href="#/" className="mt-3 inline-block font-medium text-primary underline-offset-4 hover:underline">
              Start a chat
            </a>
          </>
        }
      />
    ),
  },
  {
    name: "Shop, multiple open",
    layout: "full",
    render: () => <FaqSection title="Shipping and care" items={shop} multiple />,
  },
];
