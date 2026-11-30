import { Button } from "@/registry/actions/button";
import { PricingTable, type PricingPlan } from "@/registry/marketing/pricing-table";
import type { Demo } from "@/registry/types";

const plans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For a founder doing the books on Sunday night.",
    price: { monthly: 0, annual: 0 },
    features: ["1 entity, 2 bank feeds", "Auto-matching up to 300 lines / month", "Month-end checklist"],
    cta: (
      <Button variant="outline" className="w-full">
        Start free
      </Button>
    ),
  },
  {
    id: "team",
    name: "Team",
    description: "For finance teams of 2-10 closing every month.",
    price: { monthly: 49, annual: 490 },
    unit: "per seat / month",
    featuresLead: "Everything in Starter, plus",
    features: ["Unlimited bank feeds and matching", "Approval rules with audit trail", "Flux analysis and notes", "Slack and email approvals"],
    cta: <Button className="w-full">Start 14-day trial</Button>,
    featured: true,
    badge: "Most teams",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For groups with several entities and auditors.",
    price: "Custom",
    featuresLead: "Everything in Team, plus",
    features: ["Multi-entity consolidation", "SSO, SCIM and role-based access", "EU data residency", "Named accountant on Slack"],
    cta: (
      <Button variant="outline" className="w-full">
        Talk to sales
      </Button>
    ),
  },
];

export const demos: Demo[] = [
  {
    name: "Three plans",
    description: "Toggle billing: prices cross-fade and the caption shows the yearly total and saving.",
    layout: "full",
    render: () => (
      <PricingTable
        title="Priced per seat, not per transaction"
        description="Every plan includes unlimited read-only seats for auditors and your accountant."
        plans={plans}
        currency="USD"
        annualNote="2 months free"
        footnote="Prices exclude VAT and sales tax. Non-profits get 40% off Team; email pricing@tally.finance."
      />
    ),
  },
  {
    name: "Annual, current plan",
    description: "In-app upgrade page: the customer's plan is marked and annual is preselected.",
    layout: "full",
    render: () => (
      <PricingTable
        plans={plans.map((p) => (p.id === "starter" ? { ...p, current: true, cta: <Button variant="secondary" className="w-full" disabled>Your plan</Button> } : p))}
        defaultBilling="annual"
        annualNote="2 months free"
        currency="EUR"
      />
    ),
  },
];
