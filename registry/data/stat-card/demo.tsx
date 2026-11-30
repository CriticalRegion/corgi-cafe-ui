import { BanknoteIcon, ClockIcon, UsersIcon } from "lucide-react";
import { StatCard } from "@/registry/data/stat-card";
import { Sparkline } from "@/registry/charts/sparkline";
import type { Demo } from "@/registry/types";

const mrr = [41.2, 42.0, 41.6, 44.1, 45.3, 47.8, 47.2, 50.9, 53.4, 56.0, 61.7, 68.4];
const latency = [212, 205, 219, 231, 244, 238, 262, 271, 266, 281, 290, 304];
const seats = [310, 312, 318, 321, 321, 327, 330, 336, 339, 342];

export const demos: Demo[] = [
  {
    name: "KPI row with trends",
    description: "Delta chip says up or down in words for screen readers. Invert flips good and bad for latency and cost.",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-4xl gap-4 sm:grid-cols-3">
        <StatCard
          label="Monthly recurring revenue"
          value="$68,420"
          delta={10.9}
          comparison="vs October"
          icon={<BanknoteIcon />}
          trend={<Sparkline data={mrr} variant="area" label="MRR, last 12 months, up 66 percent" className="h-10 w-24" />}
          footnote="Target $75,000 by 31 December"
        />
        <StatCard
          label="p95 latency"
          value="304 ms"
          delta={7.2}
          invert
          comparison="vs last week"
          icon={<ClockIcon />}
          trend={<Sparkline data={latency} invert label="p95 latency, last 12 hours, rising" className="h-10 w-24" />}
          footnote="SLO is 250 ms. Breached since 14:00 UTC"
        />
        <StatCard
          label="Active seats"
          value="342"
          delta={0}
          comparison="vs last week"
          icon={<UsersIcon />}
          trend={<Sparkline data={seats} tone="neutral" label="Active seats, last 10 weeks, steady growth" className="h-10 w-24" />}
        />
      </div>
    ),
  },
  {
    name: "Loading and minimal",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        <StatCard label="Monthly recurring revenue" value="$0" loading />
        <StatCard label="Open invoices" value="17" />
      </div>
    ),
  },
  {
    name: "Narrow",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-[19rem]">
        <StatCard label="Refund rate" value="1.8%" delta={-0.4} invert deltaFormatter={(d) => `${d.toFixed(1)} pts`} comparison="vs last month" />
      </div>
    ),
  },
];
