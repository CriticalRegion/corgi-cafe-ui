import { BentoCard, BentoFeatures, BentoGrid } from "@/registry/marketing/bento-features";
import type { Demo } from "@/registry/types";

function TimelineMock() {
  const events = [
    ["14:02", "Alert", "p95 latency > 1.2s on checkout-api"],
    ["14:03", "Paged", "Mirela Vasquez acknowledged"],
    ["14:09", "Deploy", "Rolled back PR 4821 (payments-sdk 3.2.0)"],
    ["14:11", "Resolved", "p95 back to 310ms"],
  ];
  return (
    <ol className="w-full max-w-md space-y-2 text-xs">
      {events.map(([t, kind, text]) => (
        <li key={t} className="grid grid-cols-[3rem_4.5rem_1fr] items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
          <span className="font-mono text-muted-foreground tabular-nums">{t}</span>
          <span className="font-medium">{kind}</span>
          <span className="truncate text-muted-foreground">{text}</span>
        </li>
      ))}
    </ol>
  );
}

function StatusMock() {
  const days = Array.from({ length: 30 }, (_, i) => (i === 21 ? "down" : i === 9 ? "warn" : "ok"));
  return (
    <div className="w-full space-y-4 text-xs">
      {["Checkout", "Dashboard", "Webhooks"].map((svc, s) => (
        <div key={svc}>
          <div className="mb-1.5 flex justify-between">
            <span className="font-medium">{svc}</span>
            <span className="text-muted-foreground tabular-nums">{["99.94%", "100%", "99.99%"][s]}</span>
          </div>
          <div className="flex gap-0.5">
            {days.map((d, i) => (
              <span
                key={i}
                className={
                  s === 0 && d === "down"
                    ? "h-6 flex-1 rounded-[2px] bg-destructive"
                    : s !== 1 && d === "warn"
                      ? "h-6 flex-1 rounded-[2px] bg-warning"
                      : "h-6 flex-1 rounded-[2px] bg-success/70"
                }
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const Kbd = ({ children }: { children: string }) => (
  <kbd className="inline-flex h-9 min-w-9 items-center justify-center rounded-md border border-border border-b-2 bg-card px-2 font-mono text-sm shadow-raised">
    {children}
  </kbd>
);

function BurnMock() {
  const pts = [4, 6, 5, 7, 9, 8, 12, 15, 14, 19, 26, 24, 30];
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${(i / (pts.length - 1)) * 300},${100 - p * 3}`).join(" ");
  return (
    <svg viewBox="0 0 300 100" className="h-28 w-full" aria-hidden="true">
      <line x1="0" x2="300" y1="40" y2="40" stroke="var(--border)" strokeDasharray="4 4" />
      <path d={path} fill="none" stroke="var(--chart-1)" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

export const demos: Demo[] = [
  {
    name: "Incident tool",
    description: "Spans add up to six per row; one tall card anchors the grid.",
    layout: "full",
    render: () => (
      <BentoFeatures
        eyebrow="Pagerline"
        title="Everything an incident needs, already open"
        description="From the first alert to the postmortem, without switching tabs or writing anything twice."
      >
        <BentoCard
          span={4}
          title="The timeline writes itself"
          description="Alerts, pages, deploys and Slack decisions land in one timeline as they happen."
          visual={<TimelineMock />}
        />
        <BentoCard
          span={2}
          tall
          title="A status page customers believe"
          description="Uptime comes from your real checks, not a toggle someone forgot to flip."
          visual={<StatusMock />}
          link={{ label: "See ours", href: "#/" }}
        />
        <BentoCard
          span={2}
          title="Keyboard first"
          description="Acknowledge, escalate and resolve without the mouse."
          visual={
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
              <span className="px-1 text-muted-foreground">then</span>
              <Kbd>A</Kbd>
            </div>
          }
        />
        <BentoCard
          span={2}
          title="Escalation that respects time zones"
          description="Pages the next person awake, with their local time shown."
          visual={
            <ul className="w-full space-y-1.5 text-xs">
              {[
                ["Mirela V.", "Lisbon", "14:03"],
                ["Kenji O.", "Tokyo", "22:03"],
                ["Ama Owusu", "Accra", "13:03"],
              ].map(([n, c, t], i) => (
                <li key={n} className={i === 0 ? "flex justify-between rounded-md bg-card px-2.5 py-1.5 font-medium shadow-raised" : "flex justify-between px-2.5 py-1.5 text-muted-foreground"}>
                  <span>{n} · {c}</span>
                  <span className="font-mono tabular-nums">{t}</span>
                </li>
              ))}
            </ul>
          }
        />
        <BentoCard
          span={3}
          title="Error budget, not vibes"
          description="SLO burn alerts fire on rate of spend, so a slow leak pages before it becomes an outage."
          visual={<BurnMock />}
        />
        <BentoCard
          span={3}
          title="Postmortem drafted in one click"
          description="Timeline, impact window and contributing deploys go straight into your template."
          link={{ label: "Read a sample postmortem", href: "#/" }}
          visual={
            <div className="w-full max-w-sm space-y-2 rounded-lg border border-border bg-card p-4 text-xs">
              <p className="font-display text-sm font-semibold">INC-2291 · Checkout latency</p>
              <p className="text-muted-foreground">Impact: 9 min · 3.1% of checkouts slowed</p>
              <div className="h-2 w-5/6 rounded bg-muted" />
              <div className="h-2 w-2/3 rounded bg-muted" />
            </div>
          }
        />
      </BentoFeatures>
    ),
  },
  {
    name: "Copy only",
    description: "Cards without visuals still hold up when the copy is specific. Spans 3 + 3.",
    layout: "padded",
    render: () => (
      <BentoGrid className="md:auto-rows-auto">
        <BentoCard span={3} title="SOC 2 Type II" description="Audited annually by Prescient. Report available under NDA." />
        <BentoCard span={3} title="EU data residency" description="Frankfurt and Dublin regions; nothing leaves the EU, including backups." />
      </BentoGrid>
    ),
  },
];
