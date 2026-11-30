import { useState } from "react";
import { CheckIcon, CloudIcon, InfoIcon, LoaderCircleIcon, XIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { Presence, PresenceSwap, type PresencePreset } from "@/registry/motion/presence-transition";
import type { Demo } from "@/registry/types";

function BannerDemo() {
  const [show, setShow] = useState(true);
  return (
    <div className="w-full max-w-md space-y-3">
      <Presence show={show} preset="down">
        <div role="status" className="flex items-start gap-3 rounded-lg border border-border bg-info-soft p-3 text-sm">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="flex-1">
            Scheduled maintenance on <span className="font-medium">Sat 14 Dec, 02:00-03:00 UTC</span>. Payouts queue and resume
            automatically.
          </p>
          <Button variant="ghost" size="icon-xs" aria-label="Dismiss notice" onClick={() => setShow(false)}>
            <XIcon />
          </Button>
        </div>
      </Presence>
      <Presence show={!show} preset="fade">
        <Button variant="outline" size="sm" onClick={() => setShow(true)}>
          Show the notice again
        </Button>
      </Presence>
    </div>
  );
}

type SaveState = "idle" | "saving" | "saved";
function SaveStatusDemo() {
  const [state, setState] = useState<SaveState>("saved");
  const edit = () => {
    setState("saving");
    window.setTimeout(() => setState("saved"), 1200);
  };
  const label = {
    idle: { icon: <CloudIcon />, text: "Unsaved changes" },
    saving: { icon: <LoaderCircleIcon className="animate-spin" />, text: "Saving…" },
    saved: { icon: <CheckIcon className="text-success" />, text: "All changes saved" },
  }[state];
  return (
    <div className="flex items-center gap-4">
      <Button size="sm" onClick={edit} disabled={state === "saving"}>
        Edit document
      </Button>
      <span aria-live="polite" className="inline-flex h-5 w-44 items-center text-sm text-muted-foreground">
        <PresenceSwap swapKey={state} className="inline-flex items-center gap-1.5 [&_svg]:size-4">
          {label.icon}
          {label.text}
        </PresenceSwap>
      </span>
    </div>
  );
}

const panels = {
  Overview: "Revenue is up 12.4% month on month, driven by 38 new Team seats.",
  Invoices: "4 invoices are overdue, totalling $9,312.00. The oldest is 21 days late.",
  Payouts: "Next payout of $18,420.55 lands on Friday 13 Dec to the account ending 0912.",
} as const;
type Panel = keyof typeof panels;

function PanelSwapDemo() {
  const [tab, setTab] = useState<Panel>("Overview");
  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-card">
      <div role="tablist" aria-label="Billing sections" className="flex gap-1 border-b border-border p-1">
        {(Object.keys(panels) as Panel[]).map((t) => (
          <Button key={t} role="tab" aria-selected={t === tab} variant={t === tab ? "secondary" : "ghost"} size="sm" onClick={() => setTab(t)}>
            {t}
          </Button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-20 p-4 text-sm">
        <PresenceSwap swapKey={tab} preset="left">
          <p>{panels[tab]}</p>
        </PresenceSwap>
      </div>
    </div>
  );
}

const presets: PresencePreset[] = ["fade", "up", "down", "left", "right", "scale", "blur"];
function PresetsDemo() {
  const [show, setShow] = useState(true);
  return (
    <div className="space-y-4">
      <Button variant="outline" size="sm" onClick={() => setShow((s) => !s)}>
        {show ? "Hide all" : "Show all"}
      </Button>
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
        {presets.map((p) => (
          <div key={p} className="grid h-16 w-20 place-items-center rounded-md border border-dashed border-border">
            <Presence show={show} preset={p}>
              <span className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">{p}</span>
            </Presence>
          </div>
        ))}
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Dismissible notice", description: "Presence: mount and unmount with a short drop-in and a faster exit.", render: () => <BannerDemo /> },
  { name: "Save status label", description: "PresenceSwap in a fixed-width slot so the label changes without moving its neighbours.", render: () => <SaveStatusDemo /> },
  { name: "Tab panel swap", description: "mode wait: the old panel leaves before the new one enters.", render: () => <PanelSwapDemo /> },
  { name: "All presets", description: "Toggle to compare every preset side by side.", render: () => <PresetsDemo /> },
];
