import { useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Banner } from "./index";

/** A stand-in for an app shell so the banner sits where it would in a real product. */
function Shell({ children, banner }: { children?: React.ReactNode; banner: React.ReactNode }) {
  return (
    <div className="w-full overflow-hidden rounded-lg border bg-background">
      <div className="flex items-center gap-3 border-b bg-card px-4 py-3 text-sm">
        <span className="font-display font-semibold tracking-tight">Tidewater Ledger</span>
        <span className="text-muted-foreground">Cash flow</span>
      </div>
      {banner}
      <div className="grid gap-3 p-5 sm:grid-cols-3">
        {[
          ["Cash on hand", "$418,260.14"],
          ["Receivables", "$92,480.00"],
          ["Runway", "14.2 months"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-md border bg-card p-4">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="mt-1 text-lg font-medium tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}

function SampleData() {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-full max-w-3xl">
      <Shell
        banner={
          <Banner
            open={open}
            tone="info"
            preset="sample-data"
            title="You are looking at sample data."
            action={
              <Button size="sm" variant="outline">
                Connect your bank
              </Button>
            }
            onDismiss={() => setOpen(false)}
          >
            Figures below are made up so you can explore.
          </Banner>
        }
      />
      {!open && (
        <Button className="mt-3" size="xs" variant="ghost" onClick={() => setOpen(true)}>
          Show banner again
        </Button>
      )}
    </div>
  );
}

function Offline() {
  const [offline, setOffline] = useState(true);
  return (
    <div className="w-full max-w-3xl">
      <Shell
        banner={
          <Banner open={offline} tone="warning" preset="offline" title="You are offline." action={<span className="text-xs text-muted-foreground">Retrying every 10 s</span>}>
            Edits are saved on this device and will sync when you reconnect.
          </Banner>
        }
      />
      <Button className="mt-3" size="sm" variant="outline" onClick={() => setOffline((v) => !v)} aria-pressed={offline}>
        {offline ? "Simulate reconnect" : "Simulate going offline"}
      </Button>
    </div>
  );
}

function Maintenance() {
  return (
    <div className="w-full max-w-3xl">
      <Shell
        banner={
          <Banner
            tone="warning"
            preset="maintenance"
            title="Scheduled maintenance, Saturday 6 Dec, 02:00 to 02:30 UTC."
            action={
              <Button size="sm" variant="outline">
                Status page
              </Button>
            }
          >
            Payments will queue and send afterwards.
          </Banner>
        }
      />
    </div>
  );
}

function Outage() {
  return (
    <div className="w-full max-w-3xl">
      <Shell
        banner={
          <Banner tone="danger" role="alert" preset="offline" title="Card payments are failing." action={<Button size="sm" variant="destructive">Follow incident 214</Button>}>
            Our processor reports elevated errors since 14:08 UTC.
          </Banner>
        }
      />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Sample data", description: "Dismissible, because the user can safely carry on.", layout: "padded", render: () => <SampleData /> },
  { name: "Offline", description: "Not dismissible: it disappears itself when the connection returns.", layout: "padded", render: () => <Offline /> },
  { name: "Scheduled maintenance", layout: "padded", render: () => <Maintenance /> },
  { name: "Active incident", description: "role=alert, used only because the state just became urgent.", layout: "padded", render: () => <Outage /> },
];
