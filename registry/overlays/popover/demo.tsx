import { useState } from "react";
import { BellIcon, CheckIcon, CopyIcon, LinkIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/registry/overlays/popover";

const field =
  "h-8 w-full rounded-md border border-input bg-background px-2.5 text-sm text-foreground placeholder:text-muted-foreground";

function ReminderDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex min-h-80 items-start justify-center">
      <Popover defaultOpen={!saved}>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <BellIcon />
            {saved ? "Reminder set for 3 Dec" : "Set payment reminder"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" onOpenAutoFocus={(e) => e.preventDefault()}>
          <PopoverHeader className="mb-3">
            <PopoverTitle>Remind Northwind Logistics</PopoverTitle>
            <PopoverDescription>INV-2041 · $4,396.50 is 5 days past due.</PopoverDescription>
          </PopoverHeader>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(true);
            }}
          >
            <label className="grid gap-1 text-xs font-medium">
              Send on
              <input className={field} type="date" defaultValue="2026-12-03" />
            </label>
            <label className="grid gap-1 text-xs font-medium">
              Note to customer
              <input className={field} defaultValue="Friendly nudge: payment was due 24 Nov." />
            </label>
            <div className="mt-1 flex justify-end gap-2">
              <PopoverClose asChild>
                <Button type="button" variant="ghost" size="sm">
                  Cancel
                </Button>
              </PopoverClose>
              <PopoverClose asChild>
                <Button type="submit" size="sm" onClick={() => setSaved(true)}>
                  Schedule
                </Button>
              </PopoverClose>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function ShareDemo() {
  const [copied, setCopied] = useState(false);
  const url = "https://app.harborledger.co/r/9fK2xQ";
  return (
    <Popover onOpenChange={(o) => !o && setCopied(false)}>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <LinkIcon />
          Share report
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-88">
        <PopoverHeader className="mb-3">
          <PopoverTitle>Share Q3 cash flow</PopoverTitle>
          <PopoverDescription>Anyone with the link can view. Expires 15 January 2027.</PopoverDescription>
        </PopoverHeader>
        <div className="flex items-center gap-2">
          <input readOnly aria-label="Report link" className={field + " font-mono text-xs"} value={url} onFocus={(e) => e.currentTarget.select()} />
          <Button
            size="icon-sm"
            variant="outline"
            aria-label={copied ? "Link copied" : "Copy link"}
            onClick={() => {
              void navigator.clipboard?.writeText(url).catch(() => undefined);
              setCopied(true);
            }}
          >
            {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
          </Button>
        </div>
        <p role="status" className="mt-2 h-4 text-xs text-success">
          {copied ? "Copied to clipboard" : ""}
        </p>
      </PopoverContent>
    </Popover>
  );
}

function PlacementDemo() {
  const sides = ["top", "right", "bottom", "left"] as const;
  return (
    <div className="flex min-h-64 flex-wrap items-center justify-center gap-3 px-24">
      {sides.map((side) => (
        <Popover key={side}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="capitalize">
              {side}
            </Button>
          </PopoverTrigger>
          <PopoverContent side={side} className="w-56 text-sm">
            <p className="font-medium">Settlement window</p>
            <p className="mt-1 text-muted-foreground">Opens {side} of its trigger and flips when it would clip the viewport.</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Form in a popover",
    description: "Opens on click, focuses the first field, closes on Escape or outside click. Shown open.",
    layout: "padded",
    render: () => <ReminderDemo />,
  },
  {
    name: "Share link with copy",
    description: "Copy swaps the icon and announces through a polite live region.",
    render: () => <ShareDemo />,
  },
  {
    name: "Placement and collision",
    description: "Side is a preference; Radix flips and shifts to stay on screen. Resize the frame to see it.",
    render: () => <PlacementDemo />,
  },
];
