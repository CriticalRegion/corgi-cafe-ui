import { useState } from "react";
import { CalendarDaysIcon, ListIcon, TableIcon } from "lucide-react";
import { SegmentedControl, SegmentedControlItem } from "@/registry/forms/segmented-control";
import type { Demo } from "@/registry/types";

function RangeDemo() {
  const [range, setRange] = useState("30d");
  const totals: Record<string, string> = { "7d": "$18,420", "30d": "$84,906", "90d": "$231,577", "12m": "$968,310" };
  return (
    <div className="flex flex-col items-start gap-3">
      <SegmentedControl aria-label="Revenue range" value={range} onValueChange={setRange}>
        <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
        <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
        <SegmentedControlItem value="90d">90 days</SegmentedControlItem>
        <SegmentedControlItem value="12m">12 months</SegmentedControlItem>
      </SegmentedControl>
      <p className="text-sm text-muted-foreground">
        Net revenue <span className="font-medium tabular-nums text-foreground">{totals[range]}</span>
      </p>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Range switcher",
    description: "Arrow keys move and select, Tab leaves. The pill springs between segments (it snaps under reduced motion).",
    render: () => <RangeDemo />,
  },
  {
    name: "With icons",
    render: () => (
      <SegmentedControl aria-label="Layout" defaultValue="table">
        <SegmentedControlItem value="list" aria-label="List">
          <ListIcon />
          List
        </SegmentedControlItem>
        <SegmentedControlItem value="table">
          <TableIcon />
          Table
        </SegmentedControlItem>
        <SegmentedControlItem value="calendar">
          <CalendarDaysIcon />
          Calendar
        </SegmentedControlItem>
      </SegmentedControl>
    ),
  },
  {
    name: "Sizes, full width and disabled",
    render: () => (
      <div className="flex w-80 max-w-full flex-col gap-4">
        <SegmentedControl aria-label="Billing" size="sm" defaultValue="annual" fill>
          <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
          <SegmentedControlItem value="annual">Annual</SegmentedControlItem>
        </SegmentedControl>
        <SegmentedControl aria-label="Seats" size="lg" defaultValue="team" fill>
          <SegmentedControlItem value="solo">Solo</SegmentedControlItem>
          <SegmentedControlItem value="team">Team</SegmentedControlItem>
          <SegmentedControlItem value="org" disabled>
            Org
          </SegmentedControlItem>
        </SegmentedControl>
      </div>
    ),
  },
];
