import { useState, type ReactNode } from "react";
import { CircleAlertIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/overlays/dialog";

const inputClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground aria-invalid:outline-solid aria-invalid:outline-2 aria-invalid:outline-destructive";

/** A positioned frame so the dialog renders inside the gallery canvas instead of the whole page. */
function Stage({ children, height = 440 }: { children: (container: HTMLElement | null) => ReactNode; height?: number }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  return (
    <div
      ref={setEl}
      className="relative w-full max-w-3xl overflow-hidden rounded-lg border bg-background"
      style={{ height }}
    >
      {children(el)}
    </div>
  );
}

function BehindContent({ children }: { children: ReactNode }) {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-display text-base font-semibold">Acme Freight · Billing</p>
          <p className="text-sm text-muted-foreground">Invoices are sent from billing@acmefreight.co</p>
        </div>
        {children}
      </div>
      <div className="mt-6 divide-y rounded-md border text-sm">
        {[
          ["INV-2041", "Northwind Logistics", "$12,480.00"],
          ["INV-2040", "Kestrel Marine", "$3,215.50"],
          ["INV-2039", "Halden & Reyes LLP", "$980.00"],
        ].map(([n, c, a]) => (
          <div key={n} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="font-mono text-xs text-muted-foreground">{n}</span>
            <span>{c}</span>
            <span className="tabular-nums">{a}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EditContactDemo() {
  const [open, setOpen] = useState(true);
  return (
    <Stage>
      {(container) => (
        <Dialog open={open} onOpenChange={setOpen}>
          <BehindContent>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                Edit billing contact
              </Button>
            </DialogTrigger>
          </BehindContent>
          <DialogContent portalContainer={container} overlayClassName="absolute" className="absolute">
            <DialogHeader>
              <DialogTitle>Edit billing contact</DialogTitle>
              <DialogDescription>Receipts and overdue notices go to this person.</DialogDescription>
            </DialogHeader>
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                setOpen(false);
              }}
            >
              <label className="grid gap-1.5 text-sm font-medium">
                Full name
                <input className={inputClass} defaultValue="Priya Raman" autoComplete="off" />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Email
                <input className={inputClass} type="email" defaultValue="priya.raman@acmefreight.co" />
              </label>
              <DialogFooter className="pt-2">
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </DialogClose>
                <Button type="submit">Save contact</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </Stage>
  );
}

const NOTES = [
  ["Faster reconciliation", "Bank feeds now match in batches of 500 instead of 50, cutting a 12,000-line import from 9 minutes to 70 seconds."],
  ["Multi-currency payouts", "Payouts can be settled in EUR, GBP or CAD without opening a second account. FX rates lock for 15 minutes."],
  ["Audit log export", "Export up to 90 days of audit events as CSV, filtered by actor or resource. Retention is unchanged at 400 days."],
  ["Fixes", "Resolved a rounding mismatch on 0.5% tax lines and a duplicate webhook when retrying within 2 seconds."],
  ["Deprecations", "The v1 /charges endpoint stops accepting writes on 31 January 2027. Migrate to /payments."],
];

function LongContentDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Review release notes</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Release 4.12 notes</DialogTitle>
          <DialogDescription>Shipped 18 November 2026. Scroll inside the body; the header and footer stay put.</DialogDescription>
        </DialogHeader>
        <DialogBody className="max-h-72 space-y-4 text-sm">
          {NOTES.map(([h, b]) => (
            <section key={h}>
              <h3 className="font-medium">{h}</h3>
              <p className="mt-1 text-muted-foreground">{b}</p>
            </section>
          ))}
        </DialogBody>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}

function InviteDemo() {
  const [email, setEmail] = useState("tomas.ibarra@");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [open, setOpen] = useState(false);
  const invalid = state === "error";
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setState("error");
      return;
    }
    setState("sending");
    window.setTimeout(() => {
      setState("idle");
      setOpen(false);
    }, 1200);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setState("idle");
      }}
    >
      <DialogTrigger asChild>
        <Button>Invite teammate</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a teammate</DialogTitle>
          <DialogDescription>They join the Lisbon Ops workspace as an editor. 3 of 10 seats are free.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <label className="grid gap-1.5 text-sm font-medium">
            Work email
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setState("idle");
              }}
              aria-invalid={invalid || undefined}
              aria-describedby="invite-error"
            />
          </label>
          <p id="invite-error" role={invalid ? "alert" : undefined} className="flex min-h-5 items-center gap-1.5 text-sm text-destructive">
            {invalid && (
              <>
                <CircleAlertIcon className="size-4" aria-hidden="true" />
                Enter a full address like tomas.ibarra@lisbonops.pt.
              </>
            )}
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={state === "sending"}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" loading={state === "sending"} loadingText="Sending invite…">
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export const demos: Demo[] = [
  {
    name: "Form dialog",
    description: "Shown open inside a preview frame. Focus starts on the first field, Tab stays inside, Escape or Cancel returns focus to the trigger.",
    layout: "padded",
    render: () => <EditContactDemo />,
  },
  {
    name: "Long content",
    description: "DialogBody scrolls on its own; the dialog never grows past the viewport.",
    render: () => <LongContentDemo />,
  },
  {
    name: "Validation and pending",
    description: "Submit the prefilled partial address to see the error, fix it, then watch the pending state lock Cancel.",
    render: () => <InviteDemo />,
  },
];
