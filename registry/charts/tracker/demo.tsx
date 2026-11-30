import { Tracker, type TrackerBlock } from "@/registry/charts/tracker";
import type { Demo } from "@/registry/types";

const monthNames = ["Sep", "Oct", "Nov"];

/** 60 days ending 29 Nov 2026, with a few incidents. */
function days(incidents: Record<number, { status: "degraded" | "down" | "unknown"; note: string }>): TrackerBlock[] {
  return Array.from({ length: 60 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 10, 29 - (59 - i)));
    const label = `${date.getUTCDate()} ${monthNames[date.getUTCMonth() - 8]}`;
    const inc = incidents[i];
    if (inc) return { status: inc.status, label: `${label}: ${inc.note}` };
    return { status: "up", label: `${label}: 100% uptime` };
  });
}

const api = days({
  9: { status: "degraded", note: "elevated latency, 99.1% uptime" },
  23: { status: "down", note: "major outage for 47 min, 96.7% uptime" },
  24: { status: "degraded", note: "recovery, 99.4% uptime" },
  51: { status: "degraded", note: "queue backlog, 99.2% uptime" },
});

const billing = days({ 0: { status: "unknown", note: "monitoring not yet enabled" }, 1: { status: "unknown", note: "monitoring not yet enabled" } });

function Row({ name, data, uptime }: { name: string; data: TrackerBlock[]; uptime: string }) {
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium text-foreground">{name}</h3>
        <span className="text-sm tabular-nums text-muted-foreground">{uptime} uptime</span>
      </div>
      <Tracker data={data} label={`${name} uptime, last 60 days`} />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>60 days ago</span>
        <span>Today</span>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Service uptime",
    description: "Sixty daily blocks. Hover or use the arrow keys to read a day; Home and End jump to the ends.",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-xl gap-6 rounded-xl border border-border bg-card p-5 shadow-raised">
        <Row name="Public API" data={api} uptime="99.62%" />
        <Row name="Billing webhooks" data={billing} uptime="100%" />
      </div>
    ),
  },
  {
    name: "Narrow, 30 days",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xs">
        <Row name="Dashboard" data={api.slice(30)} uptime="99.81%" />
      </div>
    ),
  },
];
