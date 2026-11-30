import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { StaggerGroup, type StaggerPreset } from "@/registry/motion/stagger-group";
import type { Demo } from "@/registry/types";

const activity = [
  { who: "Priya Raman", what: "approved invoice INV-2041", when: "2 min ago", amount: "$4,180.00" },
  { who: "Tomás Ibarra", what: "uploaded Q3 receipts (14 files)", when: "18 min ago", amount: "" },
  { who: "Mei Takahashi", what: "requested a refund on ORD-88213", when: "1 h ago", amount: "$129.50" },
  { who: "Daniel Okafor", what: "changed the payout schedule to weekly", when: "3 h ago", amount: "" },
  { who: "Lena Fischer", what: "paid invoice INV-2037", when: "Yesterday", amount: "$12,400.00" },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("");

function ActivityDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold">Recent activity</h3>
        <Button variant="ghost" size="sm" onClick={() => setRun((r) => r + 1)}>
          <RotateCcwIcon />
          Replay
        </Button>
      </div>
      <StaggerGroup
        as="ul"
        itemAs="li"
        replayKey={run}
        className="divide-y divide-border rounded-lg border border-border bg-card"
      >
        {activity.map((a) => (
          <div key={a.what} className="flex items-center gap-3 px-4 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
              {initials(a.who)}
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate">
                <span className="font-medium">{a.who}</span> <span className="text-muted-foreground">{a.what}</span>
              </p>
              <p className="text-xs text-muted-foreground">{a.when}</p>
            </div>
            {a.amount && <span className="font-mono text-sm tabular-nums">{a.amount}</span>}
          </div>
        ))}
      </StaggerGroup>
    </div>
  );
}

const plans = [
  { name: "Starter", price: "$0", note: "Up to 3 projects" },
  { name: "Team", price: "$24", note: "Per seat, billed yearly" },
  { name: "Business", price: "$59", note: "SSO and audit log" },
  { name: "Enterprise", price: "Custom", note: "Dedicated region" },
  { name: "Nonprofit", price: "$8", note: "Verified charities" },
  { name: "Education", price: "$0", note: "Students and faculty" },
];

function GridDemo() {
  const [run, setRun] = useState(0);
  const [preset, setPreset] = useState<StaggerPreset>("blur-slide");
  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["fade", "slide", "scale", "blur-slide"] as const).map((p) => (
          <Button
            key={p}
            size="xs"
            variant={p === preset ? "secondary" : "ghost"}
            aria-pressed={p === preset}
            onClick={() => {
              setPreset(p);
              setRun((r) => r + 1);
            }}
          >
            {p}
          </Button>
        ))}
        <Button className="ml-auto" variant="outline" size="sm" onClick={() => setRun((r) => r + 1)}>
          <RotateCcwIcon />
          Replay
        </Button>
      </div>
      <StaggerGroup preset={preset} replayKey={run} stagger={0.06} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {plans.map((p) => (
          <div key={p.name} className="rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">{p.name}</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums">{p.price}</p>
            <p className="mt-2 text-xs text-muted-foreground">{p.note}</p>
          </div>
        ))}
      </StaggerGroup>
    </div>
  );
}

function EmptyDemo() {
  const [items, setItems] = useState<string[]>([]);
  const [run, setRun] = useState(0);
  const load = () => {
    setItems(["Berlin to Lisbon, 14 Mar", "Lisbon to Porto, 17 Mar", "Porto to Madrid, 20 Mar"]);
    setRun((r) => r + 1);
  };
  return (
    <div className="w-full max-w-sm space-y-3">
      <Button variant="outline" size="sm" onClick={items.length ? () => setItems([]) : load}>
        {items.length ? "Clear trips" : "Load trips"}
      </Button>
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No trips booked yet.
        </p>
      ) : (
        <StaggerGroup as="ul" itemAs="li" replayKey={run} className="space-y-2">
          {items.map((t) => (
            <div key={t} className="rounded-md bg-muted px-3 py-2 text-sm">
              {t}
            </div>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Activity feed", description: "A list arriving after a fetch. Replay re-runs the cascade.", render: () => <ActivityDemo /> },
  {
    name: "Card grid with presets",
    description: "Pick a preset to compare. The total cascade is capped so long lists still land fast.",
    render: () => <GridDemo />,
  },
  { name: "From empty", description: "Empty state first; the stagger plays only when real data arrives.", render: () => <EmptyDemo /> },
];
