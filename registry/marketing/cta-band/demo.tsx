import { ArrowRightIcon, CalendarIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { CtaBand } from "@/registry/marketing/cta-band";
import type { Demo } from "@/registry/types";

export const demos: Demo[] = [
  {
    name: "Muted",
    description: "The default: sits on the page background without shouting.",
    layout: "full",
    render: () => (
      <CtaBand
        lead="Your next close starts 1 April."
        title="Have the bank recs done before it does."
        description="Connect Xero or QuickBooks and your banks in under an hour. We match the last 12 months overnight."
        actions={
          <>
            <Button size="lg">
              Start 14-day trial
              <ArrowRightIcon />
            </Button>
            <Button size="lg" variant="outline">
              <CalendarIcon />
              Book a demo
            </Button>
          </>
        }
        reassurance={["No card required", "Free auditor seats", "Cancel any time"]}
      />
    ),
  },
  {
    name: "Inverted",
    description: "Primary background for the final CTA on a long page. Use the secondary button variant on it.",
    layout: "full",
    render: () => (
      <CtaBand
        tone="inverted"
        title="Pottery classes in Bristol, booked in two taps."
        description="Six-week wheel courses start every Tuesday and Saturday. Clay, glazes and firing included."
        actions={
          <>
            <Button size="lg" variant="secondary">
              See spring dates
            </Button>
          </>
        }
        reassurance={["From £185", "Max 8 per class"]}
      />
    ),
  },
  {
    name: "Single action",
    layout: "full",
    render: () => (
      <CtaBand
        title="Ship the release email in five minutes."
        actions={<Button className="w-full">Install the GitHub app</Button>}
        reassurance={["Free for public repos"]}
      />
    ),
  },
];
