import { useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { LastUpdated } from "./index";

const NOW = Date.UTC(2026, 2, 31, 9, 42, 0);
const ago = (ms: number) => NOW - ms;
const MIN = 60_000;

function Card({ title, value, children }: { title: string; value: string; children: React.ReactNode }) {
  return (
    <div className="w-full max-w-sm rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-medium tracking-tight tabular-nums">{value}</p>
        </div>
      </div>
      <div className="mt-3 border-t pt-3">{children}</div>
    </div>
  );
}

function Interactive() {
  const [updated, setUpdated] = useState(Date.now() - 6 * MIN);
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setUpdated(Date.now());
      setRefreshing(false);
    }, 1400);
  };
  return (
    <Card title="Open receivables" value="$92,480.00">
      <LastUpdated updatedAt={updated} staleAfter={5 * MIN} onRefresh={refresh} refreshing={refreshing} />
    </Card>
  );
}

function States() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Card title="Cash on hand" value="$418,260.14">
        <LastUpdated now={NOW} updatedAt={ago(4_000)} onRefresh={() => undefined} />
      </Card>
      <Card title="Failed payments (24 h)" value="3">
        <LastUpdated now={NOW} updatedAt={ago(2 * MIN + 10_000)} onRefresh={() => undefined} />
      </Card>
      <Card title="Open receivables" value="$92,480.00">
        <LastUpdated now={NOW} updatedAt={ago(47 * MIN)} onRefresh={() => undefined} />
      </Card>
      <Card title="FX rates (GBP/USD)" value="1.2874">
        <LastUpdated now={NOW} updatedAt={ago(3 * 3600_000)} staleAfter={15 * MIN} label="Rates from" />
      </Card>
    </div>
  );
}

function InToolbar() {
  return (
    <div className="flex w-full max-w-xl flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-4 py-2.5">
      <p className="text-sm font-medium">Payments</p>
      <div className="flex items-center gap-3">
        <LastUpdated now={NOW} updatedAt={ago(9 * MIN)} staleAfter={5 * MIN} onRefresh={() => undefined} />
        <Button size="sm" variant="outline">
          Export CSV
        </Button>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Live, with refresh", description: "Starts 6 minutes old, so it is stale. Refresh and it clears.", render: () => <Interactive /> },
  { name: "Freshness ladder", description: "Just now, 2 minutes, 47 minutes (stale) and 3 hours with a tighter threshold.", render: () => <States /> },
  { name: "In a toolbar", render: () => <InToolbar /> },
];
