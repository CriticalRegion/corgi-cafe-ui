import { useState } from "react";
import {
  AnimatedAccordion,
  AnimatedAccordionContent,
  AnimatedAccordionItem,
  AnimatedAccordionTrigger,
} from "@/registry/motion/animated-accordion";
import type { Demo } from "@/registry/types";

const faqs = [
  {
    q: "When do payouts arrive?",
    a: "Payouts are sent every weekday at 17:00 UTC and land in 1-2 business days. SEPA transfers usually arrive the next morning; US ACH can take two days.",
  },
  {
    q: "Can I change my billing currency?",
    a: "Yes, once per billing period. Go to Settings, then Billing, then Currency. Existing invoices keep their original currency; new ones use the new one.",
  },
  {
    q: "What happens if a card payment fails?",
    a: "We retry on days 1, 3 and 7 and email the billing contact each time. After the third failure the subscription moves to past due, but your data is kept for 60 days.",
  },
  {
    q: "Do you support purchase orders?",
    a: "On Business and Enterprise plans. Add the PO number when you upgrade and it appears on every invoice. Net-30 terms are available for annual contracts over $10,000.",
  },
];

function FaqDemo() {
  return (
    <div className="w-full max-w-xl">
      <AnimatedAccordion type="single" collapsible defaultValue="item-0">
        {faqs.map((f, i) => (
          <AnimatedAccordionItem key={f.q} value={`item-${i}`}>
            <AnimatedAccordionTrigger>{f.q}</AnimatedAccordionTrigger>
            <AnimatedAccordionContent>{f.a}</AnimatedAccordionContent>
          </AnimatedAccordionItem>
        ))}
      </AnimatedAccordion>
    </div>
  );
}

function SettingsDemo() {
  const [open, setOpen] = useState<string[]>(["notifications"]);
  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-card px-4">
      <AnimatedAccordion type="multiple" value={open} onValueChange={setOpen}>
        <AnimatedAccordionItem value="notifications">
          <AnimatedAccordionTrigger icon="plus">Email notifications</AnimatedAccordionTrigger>
          <AnimatedAccordionContent className="space-y-2">
            {["New invoice paid", "Payout sent", "Weekly summary (Mondays)"].map((l) => (
              <label key={l} className="flex items-center gap-2 text-foreground">
                <input type="checkbox" defaultChecked className="size-4 accent-primary" />
                {l}
              </label>
            ))}
          </AnimatedAccordionContent>
        </AnimatedAccordionItem>
        <AnimatedAccordionItem value="security">
          <AnimatedAccordionTrigger icon="plus">Security</AnimatedAccordionTrigger>
          <AnimatedAccordionContent>
            Two-factor authentication is on (authenticator app, added 3 Sep). 2 active sessions: MacBook Pro in Lisbon and iPhone 15 in Porto.
          </AnimatedAccordionContent>
        </AnimatedAccordionItem>
        <AnimatedAccordionItem value="danger" disabled>
          <AnimatedAccordionTrigger icon="plus">Delete workspace (owner only)</AnimatedAccordionTrigger>
          <AnimatedAccordionContent>Only the workspace owner can delete it.</AnimatedAccordionContent>
        </AnimatedAccordionItem>
      </AnimatedAccordion>
      <p className="border-t border-border py-2 text-xs text-muted-foreground">Open: {open.length ? open.join(", ") : "none"}</p>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "FAQ, single", description: "One open at a time. Height animates to auto; the closing panel shrinks faster than the opening one grows.", render: () => <FaqDemo /> },
  { name: "Settings, multiple + disabled", description: "Controlled, several open at once, plus icon turning into a cross, and a disabled item.", render: () => <SettingsDemo /> },
];
