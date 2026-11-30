import { ChangelogFeed, type ChangelogEntry } from "@/registry/marketing/changelog-feed";
import type { Demo } from "@/registry/types";

function RuleMock() {
  return (
    <div className="p-6 text-sm">
      <div className="mx-auto max-w-md rounded-lg border border-border bg-card p-4 shadow-raised">
        <p className="text-xs text-muted-foreground">Rule · Card spend</p>
        <p className="mt-1 font-medium">
          When merchant is <span className="rounded bg-muted px-1.5 font-mono">AWS</span> and amount is over{" "}
          <span className="rounded bg-muted px-1.5 font-mono">$2,000</span>
        </p>
        <p className="mt-2 text-muted-foreground">Code to 6120 Cloud hosting · Ask Ama Owusu</p>
      </div>
    </div>
  );
}

const entries: ChangelogEntry[] = [
  {
    id: "4-8",
    date: "2026-03-18",
    version: "v4.8",
    title: "Spend rules can now code transactions, not just route them",
    summary: "Rules that match a merchant and amount can set the account, tax rate and tracking category before anyone looks at the line.",
    media: <RuleMock />,
    changes: [
      { kind: "new", text: "Auto-coding actions in spend rules" },
      { kind: "improved", text: "Rule tester shows which of the last 500 lines would have matched" },
      { kind: "fixed", text: "Approvals no longer stall when an approver is deactivated mid-chain" },
    ],
    href: "#/",
  },
  {
    id: "4-7",
    date: "2026-03-04",
    version: "v4.7",
    title: "Bank feeds for 14 more EU banks",
    summary: "Including ING, Bunq, N26 and Revolut Business, via direct PSD2 connections rather than screen scraping.",
    changes: [
      { kind: "new", text: "Direct feeds for ING, Bunq, N26, Revolut Business and 10 others" },
      { kind: "improved", text: "Feed reconnect reminders 7 days before consent expires" },
    ],
  },
  {
    id: "4-6",
    date: "2026-02-19",
    version: "v4.6",
    title: "Faster matching on large Stripe payouts",
    changes: [
      { kind: "improved", text: "Payouts with 5,000+ charges match in under 10 seconds (was ~2 minutes)" },
      { kind: "fixed", text: "Refunds in a different currency from the charge now net correctly" },
    ],
  },
];

export const demos: Demo[] = [
  {
    name: "Feed",
    description: "Entries newer than lastSeen get a New marker.",
    layout: "full",
    render: () => (
      <ChangelogFeed
        title="What's new in Tally"
        description="Shipped every other Wednesday. Subscribe by RSS or email."
        entries={entries}
        lastSeen="2026-03-01"
      />
    ),
  },
  {
    name: "No header",
    layout: "full",
    render: () => (
      <ChangelogFeed entries={entries.slice(1)} />
    ),
  },
  {
    name: "Empty",
    layout: "full",
    render: () => <ChangelogFeed title="Changelog" entries={[]} />,
  },
];
