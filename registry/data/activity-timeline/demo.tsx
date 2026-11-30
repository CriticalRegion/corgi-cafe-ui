import { CheckIcon, FileTextIcon, MailIcon, PencilIcon, TriangleAlertIcon } from "lucide-react";
import { ActivityTimeline, type ActivityEvent } from "@/registry/data/activity-timeline";
import type { Demo } from "@/registry/types";

const NOW = new Date("2026-11-29T16:00:00Z");

const events: ActivityEvent[] = [
  {
    id: "e1",
    at: "2026-11-29T14:42:00Z",
    tone: "success",
    icon: <CheckIcon />,
    title: (
      <>
        <strong>Amara Okafor</strong> marked invoice <strong>INV-2049</strong> as paid
      </>
    ),
    detail: "Wire received from Vantage Robotics: $24,300.00, reference VR-NOV-0922.",
  },
  {
    id: "e2",
    at: "2026-11-29T11:05:00Z",
    tone: "info",
    icon: <MailIcon />,
    title: (
      <>
        Reminder sent to <strong>Kestrel Analytics</strong> for INV-2043
      </>
    ),
  },
  {
    id: "e3",
    at: "2026-11-28T17:30:00Z",
    tone: "warning",
    icon: <PencilIcon />,
    title: (
      <>
        <strong>Tomás Ibarra</strong> changed payment terms from Net 30 to Net 15
      </>
    ),
    detail: "Requested by the client after the October scope change.",
  },
  {
    id: "e4",
    at: "2026-11-28T09:12:00Z",
    tone: "danger",
    icon: <TriangleAlertIcon />,
    title: (
      <>
        Payment of <strong>$890.00</strong> failed for INV-2043: card declined
      </>
    ),
  },
  {
    id: "e5",
    at: "2026-11-24T10:00:00Z",
    icon: <FileTextIcon />,
    title: (
      <>
        <strong>Priya Raman</strong> created invoice <strong>INV-2043</strong>
      </>
    ),
  },
];

export const demos: Demo[] = [
  {
    name: "Invoice activity, grouped by day",
    description: "Newest first with Today and Yesterday headings. Each marker has an icon and tone, but the sentence carries the meaning.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-raised">
        <h2 className="mb-4 font-display text-sm font-semibold text-foreground">Activity</h2>
        <ActivityTimeline label="Activity on INV-2043" events={events} now={NOW} />
      </div>
    ),
  },
  {
    name: "Ungrouped, short",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-sm">
        <ActivityTimeline label="Recent activity" events={events.slice(0, 3)} groupByDay={false} now={NOW} />
      </div>
    ),
  },
  {
    name: "Loading and empty",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-sm gap-8">
        <ActivityTimeline label="Activity" events={[]} loading />
        <ActivityTimeline label="Activity" events={[]} emptyMessage="Nothing has happened to this invoice yet" />
      </div>
    ),
  },
];
