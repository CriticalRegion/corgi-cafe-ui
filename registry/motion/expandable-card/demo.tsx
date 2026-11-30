import { CloudOffIcon, FileSpreadsheetIcon, ShieldCheckIcon, type LucideIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import {
  ExpandableCard,
  ExpandableCardBody,
  ExpandableCardClose,
  ExpandableCardContent,
  ExpandableCardMedia,
  ExpandableCardSubtitle,
  ExpandableCardTitle,
  ExpandableCardTrigger,
} from "@/registry/motion/expandable-card";
import type { Demo } from "@/registry/types";

type Item = {
  title: string;
  status: string;
  icon: LucideIcon;
  chart: string;
  eta: string;
  body: string[];
};

const roadmap: Item[] = [
  {
    title: "Offline mode",
    status: "In beta",
    icon: CloudOffIcon,
    chart: "var(--chart-1)",
    eta: "Shipping 18 Feb",
    body: [
      "Field teams can open, edit and sign inspection reports with no signal. Changes queue locally and sync in order when the device reconnects.",
      "Conflicts are resolved per field, not per document, so two inspectors editing different sections never overwrite each other.",
    ],
  },
  {
    title: "Bulk export to CSV",
    status: "Planned",
    icon: FileSpreadsheetIcon,
    chart: "var(--chart-2)",
    eta: "Q2",
    body: [
      "Export up to 250,000 rows from any saved view, with the same filters and column order you see on screen.",
      "Large exports run in the background and arrive as a signed link that expires after 24 hours.",
    ],
  },
  {
    title: "Audit log v2",
    status: "Shipped",
    icon: ShieldCheckIcon,
    chart: "var(--chart-3)",
    eta: "Released 2 Dec",
    body: [
      "Every permission change, export and login is now recorded with the actor, IP range and before/after values.",
      "Retention is 400 days on Business and unlimited on Enterprise. Stream events to your SIEM over a webhook.",
    ],
  },
];

function Media({ item, large }: { item: Item; large?: boolean }) {
  const Icon = item.icon;
  return (
    <ExpandableCardMedia
      className={large ? "h-48" : "h-28"}
    >
      <div
        className="grid h-full w-full place-items-center"
        style={{ background: `color-mix(in oklab, ${item.chart} 18%, var(--card))` }}
      >
        <Icon className={large ? "size-12" : "size-8"} style={{ color: item.chart }} aria-hidden />
      </div>
    </ExpandableCardMedia>
  );
}

function RoadmapCard({ item }: { item: Item }) {
  return (
    <ExpandableCard>
      <ExpandableCardTrigger className="w-full">
        <Media item={item} />
        <div className="space-y-0.5 p-4">
          <ExpandableCardTitle className="text-base">{item.title}</ExpandableCardTitle>
          <ExpandableCardSubtitle>
            {item.status} · {item.eta}
          </ExpandableCardSubtitle>
        </div>
      </ExpandableCardTrigger>
      <ExpandableCardContent>
        <ExpandableCardClose />
        <Media item={item} large />
        <div className="space-y-0.5 px-6 pt-5">
          <ExpandableCardTitle className="text-xl">{item.title}</ExpandableCardTitle>
          <ExpandableCardSubtitle>
            {item.status} · {item.eta}
          </ExpandableCardSubtitle>
        </div>
        <ExpandableCardBody className="space-y-3 px-6 pt-3 pb-6 text-sm leading-relaxed">
          {item.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <div className="flex gap-2 pt-2">
            <Button size="sm">Join the beta</Button>
            <Button size="sm" variant="ghost">
              Read the spec
            </Button>
          </div>
        </ExpandableCardBody>
      </ExpandableCardContent>
    </ExpandableCard>
  );
}

export const demos: Demo[] = [
  {
    name: "Roadmap grid",
    description: "Click or press Enter on a card. The card, its art and title morph into the dialog; Escape morphs back.",
    render: () => (
      <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        {roadmap.map((item) => (
          <RoadmapCard key={item.title} item={item} />
        ))}
      </div>
    ),
  },
  {
    name: "Single card, narrow",
    description: "On a phone the detail fills the width with a 16px gutter.",
    render: () => (
      <div className="w-64">
        <RoadmapCard item={roadmap[0]} />
      </div>
    ),
  },
];
