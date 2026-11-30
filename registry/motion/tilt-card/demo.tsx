import { BarChart3Icon, LockKeyholeIcon, ZapIcon } from "lucide-react";
import { TiltCard } from "@/registry/motion/tilt-card";
import type { Demo } from "@/registry/types";

const features = [
  { icon: ZapIcon, title: "Same-day payouts", body: "Funds settle by 17:00 UTC on any business day, with no extra fee under $50,000." },
  { icon: LockKeyholeIcon, title: "Per-card limits", body: "Set daily, monthly and merchant-category limits for each of your 240 cards." },
  { icon: BarChart3Icon, title: "Live spend reports", body: "Budgets update as cards are swiped, not at month end." },
];

export const demos: Demo[] = [
  {
    name: "Feature cards",
    description: "Hover a card: it tilts up to 6 degrees and a soft light plus border highlight follow the pointer.",
    render: () => (
      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, body }) => (
          <TiltCard key={title}>
            <div className="space-y-2 p-5">
              <Icon className="size-5 text-primary" aria-hidden />
              <h3 className="font-display font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{body}</p>
            </div>
          </TiltCard>
        ))}
      </div>
    ),
  },
  {
    name: "Pricing highlight, spotlight off",
    description: "Tilt alone, for a single featured card.",
    render: () => (
      <TiltCard spotlight={false} maxTilt={4} className="w-72">
        <div className="p-6">
          <p className="text-sm text-muted-foreground">Business</p>
          <p className="mt-1 font-display text-4xl font-semibold">
            $59<span className="text-base font-normal text-muted-foreground"> / seat / mo</span>
          </p>
          <ul className="mt-4 space-y-1.5 text-sm">
            <li>SAML single sign-on</li>
            <li>Audit log, 400-day retention</li>
            <li>Priority support, 4h response</li>
          </ul>
        </div>
      </TiltCard>
    ),
  },
];
