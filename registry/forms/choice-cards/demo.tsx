import { useState } from "react";
import { TruckIcon, ZapIcon } from "lucide-react";
import { ChoiceCards } from "@/registry/forms/choice-cards";
import type { Demo } from "@/registry/types";

function PlanDemo() {
  const [plan, setPlan] = useState("team");
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <ChoiceCards
        legend="Choose a plan"
        columns={3}
        value={plan}
        onValueChange={setPlan}
        options={[
          { value: "solo", title: "Solo", description: "1 seat, 3 projects", meta: "$9" },
          { value: "team", title: "Team", description: "Up to 25 seats, unlimited projects", meta: "$29" },
          { value: "org", title: "Organization", description: "SSO, audit log and a named contact", meta: "$99" },
        ]}
      />
      <p className="text-xs text-muted-foreground">Selected: {plan}. Arrow keys move and select; Tab leaves the group.</p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Plan picker",
    description: "A radio group where every card is the control. A check badge shows selection, so it is not colour-only.",
    render: () => <PlanDemo />,
  },
  {
    name: "Shipping method",
    render: () => (
      <div className="w-full max-w-md">
        <ChoiceCards
          legend="Delivery"
          hint="Orders placed before 14:00 ship the same day."
          defaultValue="standard"
          options={[
            { value: "standard", title: "Standard", description: "Arrives Thu 4 Dec to Mon 8 Dec", meta: "Free", icon: <TruckIcon /> },
            { value: "express", title: "Express", description: "Arrives Wed 3 Dec by 12:00", meta: "$14.00", icon: <ZapIcon /> },
            { value: "pickup", title: "Collect from Rotterdam", description: "Ready in 2 hours", meta: "Free", disabled: true },
          ]}
        />
      </div>
    ),
  },
  {
    name: "Multiple with error",
    description: "A checkbox group of cards: Tab moves between cards and Space toggles.",
    render: () => (
      <div className="w-full max-w-xl">
        <ChoiceCards
          multiple
          columns={2}
          legend="Add-ons"
          error="Choose at least one add-on to continue."
          options={[
            { value: "sso", title: "Single sign-on", description: "SAML with Okta and Entra ID", meta: "+$12" },
            { value: "audit", title: "Audit log", description: "13 months of history, exportable", meta: "+$8" },
            { value: "sla", title: "99.95% SLA", description: "Credit-backed uptime commitment", meta: "+$20" },
            { value: "support", title: "Priority support", description: "Replies within 1 business hour", meta: "+$15" },
          ]}
        />
      </div>
    ),
  },
  {
    name: "Narrow",
    render: () => (
      <div className="w-[320px] max-w-full">
        <ChoiceCards
          legend="Notification channel"
          defaultValue="email"
          options={[
            { value: "email", title: "Email", description: "priya.raman@northwind.co" },
            { value: "sms", title: "SMS", description: "+44 7700 900482" },
          ]}
        />
      </div>
    ),
  },
];
