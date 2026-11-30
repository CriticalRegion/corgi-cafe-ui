// Claim drafts: each drafted claim with its filled-in text, one-tap copy, the operator's form and the
// 28-day deadline. Pure UI: pass claims in (draftClaim from app/lib/refund.ts).
import { ExternalLinkIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { CopyButton } from "@/registry/actions/copy-button";
import { StatusBadge } from "@/registry/data/status-badge";
import type { Claim } from "@/app/lib/types";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const STATUS = { draft: "info", submitted: "warning", paid: "success" } as const;

export function ClaimDrafts({ claims }: { claims: Claim[] }) {
  if (claims.length === 0) return null;
  return (
    <section aria-labelledby="claims-title" className="space-y-3">
      <h2 id="claims-title" className="font-display text-lg font-semibold">
        Claim drafts <span className="text-sm font-normal text-muted-foreground">· review before submitting</span>
      </h2>
      <ul className="space-y-3">
        {claims.map((c) => {
          const t = c.journey.ticket;
          return (
            <li key={c.id} className="space-y-3 rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">
                  {t.fromName} → {t.toName}
                </p>
                <StatusBadge tone={STATUS[c.status]} size="sm">
                  {c.status}
                </StatusBadge>
                <p className="ml-auto font-display text-lg font-semibold tabular-nums text-primary">{gbp.format(c.journey.owedPence / 100)}</p>
              </div>
              <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-3 font-mono text-xs leading-relaxed">{c.body}</pre>
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton value={c.body} size="sm">
                  Copy claim
                </CopyButton>
                <Button asChild size="sm" variant="outline">
                  <a href={c.operatorUrl} target="_blank" rel="noreferrer">
                    Open {t.operator} form
                    <ExternalLinkIcon />
                  </a>
                </Button>
                <span className="ml-auto text-xs text-muted-foreground">Claim by {date.format(new Date(c.deadline))}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
