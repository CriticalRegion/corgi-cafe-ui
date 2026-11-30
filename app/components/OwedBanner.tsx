import { PoundSterlingIcon, TrainFrontIcon } from "lucide-react";
import { Banner } from "@/registry/feedback/banner";
import type { Journey } from "@/app/lib/types";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export function totalOwedPence(journeys: Journey[]): number {
  return journeys.reduce((sum, j) => sum + j.owedPence, 0);
}

export function OwedBanner({ journeys, loading = false, action }: { journeys: Journey[]; loading?: boolean; action?: React.ReactNode }) {
  if (loading) {
    return (
      <Banner tone="neutral" icon={<TrainFrontIcon />} title="Checking your journeys…">
        Looking up how late each train arrived.
      </Banner>
    );
  }

  const claimable = journeys.filter((j) => j.owedPence > 0);
  if (claimable.length === 0) {
    return (
      <Banner tone="neutral" icon={<TrainFrontIcon />} title={journeys.length ? "No delays found." : "No tickets yet."}>
        {journeys.length ? "None of your trains were 15 minutes or more late." : "Paste an e-ticket email to check what you're owed."}
      </Banner>
    );
  }

  return (
    <Banner tone="info" icon={<PoundSterlingIcon />} title={`Estimated compensation: ${gbp.format(totalOwedPence(journeys) / 100)}`} action={action}>
      across {claimable.length} delayed {claimable.length === 1 ? "journey" : "journeys"}, based on mock rail data.
    </Banner>
  );
}
