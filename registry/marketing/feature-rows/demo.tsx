import { ArrowDownRightIcon, ArrowUpRightIcon, CheckIcon, LinkIcon, UserRoundCheckIcon } from "lucide-react";
import { FeatureRows } from "@/registry/marketing/feature-rows";
import type { Demo } from "@/registry/types";

function MatchMock() {
  const rows = [
    { bank: "STRIPE PAYOUT 8841", ledger: "INV-2093 · Oakline Ltd", amount: "£4,180.00", conf: "Exact" },
    { bank: "HMRC VAT Q1", ledger: "VAT return Q1 2026", amount: "£12,644.20", conf: "Exact" },
    { bank: "AWS EMEA SARL", ledger: "Bill · Amazon Web Services", amount: "£1,902.37", conf: "98%" },
  ];
  return (
    <div className="rounded-xl border border-border bg-card p-4 text-sm shadow-raised">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-medium">Suggested matches</p>
        <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs text-success">1,204 auto-matched</span>
      </div>
      <ul className="divide-y divide-border">
        {rows.map((r) => (
          <li key={r.bank} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 py-2.5">
            <span className="truncate font-mono text-xs">{r.bank}</span>
            <span className="text-right font-mono text-xs tabular-nums">{r.amount}</span>
            <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
              <LinkIcon className="size-3 shrink-0" aria-hidden="true" />
              {r.ledger}
            </span>
            <span className="text-right text-xs text-muted-foreground">{r.conf}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ApprovalMock() {
  return (
    <div className="space-y-3 text-sm">
      <div className="rounded-xl border border-border bg-card p-4 shadow-raised">
        <p className="text-xs text-muted-foreground">Rule · Bills</p>
        <p className="mt-1 font-medium">
          When amount is over <span className="rounded bg-muted px-1.5 py-0.5 font-mono">£5,000</span>
        </p>
        <div className="mt-3 flex items-center gap-2 text-muted-foreground">
          <UserRoundCheckIcon className="size-4" aria-hidden="true" />
          Finance lead, then CFO
        </div>
      </div>
      <div className="ml-6 rounded-xl border border-border bg-card p-4 shadow-raised">
        <div className="flex items-center justify-between">
          <p className="font-medium">Figma · Annual plan</p>
          <p className="font-mono tabular-nums">£9,360.00</p>
        </div>
        <ol className="mt-3 space-y-1.5 text-xs">
          <li className="flex items-center gap-2 text-success">
            <CheckIcon className="size-3.5" aria-hidden="true" /> Approved by Priya Raman · 09:14
          </li>
          <li className="flex items-center gap-2 text-muted-foreground">
            <span className="size-3.5 rounded-full border border-input" aria-hidden="true" /> Waiting on Tomás Ibarra (CFO)
          </li>
        </ol>
      </div>
    </div>
  );
}

function FluxMock() {
  const rows = [
    { name: "Cloud hosting", delta: 18, up: true },
    { name: "Contractors", delta: 42, up: true },
    { name: "Travel", delta: 23, up: false },
    { name: "Software", delta: 6, up: true },
  ];
  return (
    <div className="rounded-xl border border-border bg-card p-4 text-sm shadow-raised">
      <p className="font-medium">March vs February</p>
      <p className="text-xs text-muted-foreground">Lines moving more than 10% need a note</p>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.name} className="grid grid-cols-[7rem_1fr_3.5rem] items-center gap-3 text-xs">
            <span>{r.name}</span>
            <span className="h-2 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full"
                style={{ width: `${r.delta * 2}%`, background: r.delta > 10 ? "var(--chart-1)" : "var(--chart-3)" }}
              />
            </span>
            <span className="flex items-center justify-end gap-0.5 font-mono tabular-nums">
              {r.up ? <ArrowUpRightIcon className="size-3" aria-hidden="true" /> : <ArrowDownRightIcon className="size-3" aria-hidden="true" />}
              {r.delta}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const features = [
  {
    eyebrow: "Reconcile",
    title: "Matches 9 in 10 bank lines before you open the laptop",
    description:
      "Tally reads every feed overnight and pairs lines with invoices, bills and payouts using amounts, references and your past decisions.",
    points: ["Learns from every manual match", "Splits one payout across 40 invoices", "Every match links back to the source"],
    link: { label: "How matching works", href: "#/" },
    visual: <MatchMock />,
  },
  {
    eyebrow: "Approvals",
    title: "Spend rules your auditors can read",
    description: "Write approval chains in plain terms. Tally routes each bill, records who approved it and when, and blocks payment until the chain is done.",
    points: ["Slack and email approvals", "Full audit trail per bill"],
    visual: <ApprovalMock />,
  },
  {
    eyebrow: "Flux analysis",
    title: "Explain the variance before the board asks",
    description: "Month-on-month movements are flagged at your threshold, with the transactions behind them one click away.",
    link: { label: "See a sample flux report", href: "#/" },
    visual: <FluxMock />,
  },
];

export const demos: Demo[] = [
  {
    name: "Three rows",
    description: "Copy and UI alternate sides automatically; they stack below md.",
    layout: "full",
    render: () => (
      <FeatureRows
        title="The close, without the spreadsheet relay"
        description="Three jobs your team does every month, done by the time they log in."
        features={features}
      />
    ),
  },
  {
    name: "Start left",
    layout: "full",
    render: () => (
      <FeatureRows start="left" features={features.slice(0, 2)} />
    ),
  },
];
