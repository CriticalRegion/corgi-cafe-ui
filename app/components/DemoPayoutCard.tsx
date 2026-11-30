import { CreditCardIcon } from "lucide-react";
import type { DemoCard } from "@/app/lib/demo-profile";

export function DemoPayoutCard({ card, name }: { card: DemoCard; name: string }) {
  return (
    <div className="max-w-sm space-y-5 rounded-xl border border-primary/20 bg-accent/50 p-5" aria-label="Simulated payout card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Demo payout card</p>
        <CreditCardIcon className="size-5 text-primary" aria-hidden="true" />
      </div>
      <p className="font-mono text-lg tracking-widest sm:text-xl">
        <span aria-hidden="true">•••• •••• •••• </span>
        <span className="sr-only">Card ending </span>{card.lastFour}
      </p>
      <div className="flex items-end justify-between gap-3 text-sm">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Cardholder</p>
          <p className="truncate font-medium">{name.trim() || "Demo passenger"}</p>
        </div>
        <div className="shrink-0">
          <p className="text-xs text-muted-foreground">Expiry</p>
          <p className="font-mono">{card.expiry}</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Random display details only. Not a real card; cannot receive payments.</p>
    </div>
  );
}
