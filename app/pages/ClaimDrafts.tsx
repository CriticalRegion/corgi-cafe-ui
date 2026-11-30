// Claim drafts: review, copy or download a complete local claim file. No external submission.
import { useState } from "react";
import { DownloadIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { CopyButton } from "@/registry/actions/copy-button";
import { StatusBadge } from "@/registry/data/status-badge";
import type { Claim } from "@/app/lib/types";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const STATUS = { draft: "info", submitted: "warning", paid: "success" } as const;

export function ClaimDrafts({ claims }: { claims: Claim[] }) {
  const [downloadMessage, setDownloadMessage] = useState("");

  function downloadClaim(claim: Claim) {
    const ticket = claim.journey.ticket;
    const text = [
      "DELAY REPAY — CLAIM DRAFT",
      "DEMO ONLY: rail delay information is mocked. This claim has not been submitted.",
      "",
      `Operator: ${ticket.operator}`,
      `Booking reference: ${ticket.bookingRef}`,
      `Travel date: ${ticket.departs.slice(0, 10)}`,
      `Claim deadline: ${claim.deadline}`,
      `Estimated compensation: ${gbp.format(claim.journey.owedPence / 100)}`,
      "",
      "PREPARED CLAIM",
      "==============",
      claim.body,
      "",
      "BEFORE MAKING A REAL CLAIM",
      "=========================",
      "Confirm the actual delay and the operator's compensation rules.",
      "Attach your original ticket or booking confirmation and supporting evidence.",
      "Add your passenger and contact details through the operator's official claim process.",
      "Downloading or copying this file does not submit a claim or request payment.",
    ].join("\n");
    let url: string | undefined;
    const link = document.createElement("a");
    try {
      url = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }));
      link.href = url;
      link.download = `delay-repay-${ticket.bookingRef.replace(/[^a-z0-9-]/gi, "-")}.txt`;
      document.body.appendChild(link);
      link.click();
      setDownloadMessage(`Claim file requested for ${ticket.bookingRef}. If your browser blocks the download, use Copy claim. Nothing has been submitted.`);
    } catch {
      setDownloadMessage("Your browser could not start the download. Use Copy claim to save the prepared text instead.");
    } finally {
      link.remove();
      // Give the browser time to consume the file before releasing its temporary URL.
      const objectUrl = url;
      if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    }
  }

  if (claims.length === 0) return null;
  return (
    <section aria-labelledby="claims-title" className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[.12em] text-primary">Ready when you are</p>
        <h2 id="claims-title" className="mt-1 font-display text-xl font-semibold tracking-tight">
          Saved claim drafts <span className="text-sm font-normal text-muted-foreground">· {claims.length}</span>
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Copy or download a draft to use in your operator’s claim form.</p>
      </div>
      {downloadMessage && <p role="status" className="rounded-md border bg-muted/40 px-3 py-2 text-sm">{downloadMessage}</p>}
      <ul className="space-y-3">
        {claims.map((c) => {
          const t = c.journey.ticket;
          return (
            <li key={c.id} className="draft-card space-y-3 rounded-xl border bg-card p-4 text-card-foreground">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">
                  {t.fromName} → {t.toName}
                </p>
                <StatusBadge tone={STATUS[c.status]} size="sm">
                  {c.status}
                </StatusBadge>
                <p className="ml-auto font-display text-lg font-semibold tabular-nums text-primary">{gbp.format(c.journey.owedPence / 100)}</p>
              </div>
              <pre className="claim-copy max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-border/70 p-3 font-mono text-xs leading-relaxed">{c.body}</pre>
              <div className="flex flex-wrap items-center gap-2">
                <CopyButton value={c.body} size="sm">
                  Copy claim
                </CopyButton>
                <Button type="button" size="sm" variant="outline" onClick={() => downloadClaim(c)}>
                  <DownloadIcon />
                  Download claim draft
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
