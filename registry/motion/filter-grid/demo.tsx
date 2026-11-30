import { useMemo, useState } from "react";
import { ShuffleIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { FlipGrid, FlipItem } from "@/registry/motion/filter-grid";
import type { Demo } from "@/registry/types";

type Team = "Design" | "Engineering" | "Operations";
const people: { name: string; role: string; team: Team; city: string }[] = [
  { name: "Priya Raman", role: "Staff designer", team: "Design", city: "Bengaluru" },
  { name: "Tomás Ibarra", role: "Platform engineer", team: "Engineering", city: "Madrid" },
  { name: "Mei Takahashi", role: "Design systems lead", team: "Design", city: "Tokyo" },
  { name: "Daniel Okafor", role: "SRE", team: "Engineering", city: "Lagos" },
  { name: "Lena Fischer", role: "Finance ops", team: "Operations", city: "Berlin" },
  { name: "Arjun Mehta", role: "iOS engineer", team: "Engineering", city: "Pune" },
  { name: "Sofia Lindqvist", role: "Brand designer", team: "Design", city: "Stockholm" },
  { name: "Kwame Asante", role: "People partner", team: "Operations", city: "Accra" },
];
const teamColor: Record<Team, string> = { Design: "var(--chart-1)", Engineering: "var(--chart-2)", Operations: "var(--chart-4)" };

function TeamDirectory() {
  const [team, setTeam] = useState<Team | "All">("All");
  const [sort, setSort] = useState<"name" | "city">("name");
  const [order, setOrder] = useState<string[] | null>(null);
  const shown = useMemo(() => {
    const list = people.filter((p) => team === "All" || p.team === team);
    if (order) return [...list].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
    return [...list].sort((a, b) => a[sort].localeCompare(b[sort]));
  }, [team, sort, order]);
  return (
    <div className="w-full max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Filter by team" className="flex flex-wrap gap-1">
          {(["All", "Design", "Engineering", "Operations"] as const).map((t) => (
            <Button key={t} size="sm" variant={team === t ? "secondary" : "ghost"} aria-pressed={team === t} onClick={() => setTeam(t)}>
              {t}
            </Button>
          ))}
        </div>
        <div className="ml-auto flex gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setOrder(null);
              setSort((s) => (s === "name" ? "city" : "name"));
            }}
          >
            Sort by {sort === "name" ? "city" : "name"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setOrder([...people.map((p) => p.name)].sort(() => Math.random() - 0.5))}>
            <ShuffleIcon />
            Shuffle
          </Button>
        </div>
      </div>
      <FlipGrid as="ul" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {shown.map((p) => (
          <FlipItem as="li" key={p.name} className="rounded-lg border border-border bg-card p-3">
            <span className="mb-2 block h-1 w-8 rounded-full" style={{ background: teamColor[p.team] }} />
            <p className="truncate text-sm font-medium">{p.name}</p>
            <p className="truncate text-xs text-muted-foreground">{p.role}</p>
            <p className="mt-2 text-xs text-muted-foreground">{p.city}</p>
          </FlipItem>
        ))}
      </FlipGrid>
    </div>
  );
}

const rows = [
  { id: "INV-2041", tag: "invoice", amount: "$4,180.00" },
  { id: "RF-0193", tag: "refund", amount: "$129.50" },
  { id: "PO-7712", tag: "payout", amount: "$18,420.55" },
  { id: "DP-0021", tag: "dispute", amount: "$640.00" },
  { id: "INV-2037", tag: "invoice", amount: "$12,400.00" },
  { id: "PO-7709", tag: "payout", amount: "$9,005.10" },
  { id: "RF-0188", tag: "refund", amount: "$42.00" },
  { id: "INV-2029", tag: "invoice", amount: "$860.00" },
];

function SearchDemo() {
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => `${r.id} ${r.tag}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="w-full max-w-sm space-y-3">
      <label className="block text-sm font-medium" htmlFor="flip-search">
        Search transactions
      </label>
      <input
        id="flip-search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={`Try "payout" or "zzz"`}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring"
      />
      <p className="sr-only" aria-live="polite">
        {shown.length} results
      </p>
      <FlipGrid
        as="ul"
        className="space-y-1.5"
        empty={<p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No transactions match "{q}".</p>}
      >
        {shown.map((r) => (
          <FlipItem as="li" key={r.id} className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
            <span className="font-mono">{r.id}</span>
            <span className="text-muted-foreground">{r.tag}</span>
            <span className="font-mono tabular-nums">{r.amount}</span>
          </FlipItem>
        ))}
      </FlipGrid>
    </div>
  );
}


export const demos: Demo[] = [
  { name: "Team directory", description: "Filter, sort and shuffle. Survivors glide to their new cell; removed cards pop out of flow.", render: () => <TeamDirectory /> },
  { name: "Live search with empty state", description: "Type to filter a list. Type nonsense to see the empty state fade in.", render: () => <SearchDemo /> },
];
