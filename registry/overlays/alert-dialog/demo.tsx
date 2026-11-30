import { useState, type ReactNode } from "react";
import { Trash2Icon, TriangleAlertIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/overlays/alert-dialog";

function Stage({ children, height = 380 }: { children: (container: HTMLElement | null) => ReactNode; height?: number }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setEl} className="relative w-full max-w-3xl overflow-hidden rounded-lg border bg-background" style={{ height }}>
      {children(el)}
    </div>
  );
}

function ProjectRow({ trigger }: { trigger: ReactNode }) {
  return (
    <div className="p-6">
      <div className="flex items-center justify-between gap-3 rounded-md border p-4">
        <div>
          <p className="font-display text-base font-semibold">harbor-ledger-prod</p>
          <p className="text-sm text-muted-foreground">14 collaborators · 2,318 invoices · last deploy 3 hours ago</p>
        </div>
        {trigger}
      </div>
    </div>
  );
}

function DeleteProjectDemo() {
  const [open, setOpen] = useState(true);
  return (
    <Stage>
      {(container) => (
        <AlertDialog open={open} onOpenChange={setOpen}>
          <ProjectRow
            trigger={
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2Icon />
                  Delete project
                </Button>
              </AlertDialogTrigger>
            }
          />
          <AlertDialogContent portalContainer={container} overlayClassName="absolute" className="absolute">
            <AlertDialogHeader>
              <AlertDialogMedia tone="destructive">
                <Trash2Icon />
              </AlertDialogMedia>
              <AlertDialogTitle>Delete harbor-ledger-prod?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes 2,318 invoices and revokes access for 14 collaborators. It cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep project</AlertDialogCancel>
              <AlertDialogAction variant="destructive">Delete project</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </Stage>
  );
}

function AsyncConfirmDemo() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
        <AlertDialogTrigger asChild>
          <Button variant="outline" disabled={done}>
            {done ? "Payment voided" : "Void payment PAY-88213"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia tone="warning">
              <TriangleAlertIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>Void payment PAY-88213?</AlertDialogTitle>
            <AlertDialogDescription>
              The $4,250.00 transfer to Kestrel Marine is reversed within one business day. The customer is notified by email.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              loading={busy}
              loadingText="Voiding…"
              onClick={(e) => {
                e.preventDefault();
                setBusy(true);
                window.setTimeout(() => {
                  setBusy(false);
                  setDone(true);
                  setOpen(false);
                }, 1400);
              }}
            >
              Void payment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-xs text-muted-foreground">The confirm button prevents the default close, shows a spinner, then closes itself.</p>
    </div>
  );
}

function DiscardDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost">Close editor</Button>
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia tone="info">
            <TriangleAlertIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Discard changes?</AlertDialogTitle>
          <AlertDialogDescription>You edited 3 line items in INV-2041 and have not saved.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction>Discard</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export const demos: Demo[] = [
  {
    name: "Destructive confirmation",
    description: "Shown open in a preview frame. Focus starts on the safe Cancel button; Escape cancels; clicking the scrim does not.",
    layout: "padded",
    render: () => <DeleteProjectDemo />,
  },
  {
    name: "Async confirm",
    description: "Prevent the default close in onClick, show loading on the action, then close when the request resolves.",
    render: () => <AsyncConfirmDemo />,
  },
  {
    name: "Compact discard",
    description: "size=sm for low-stakes confirmations with two equal buttons.",
    render: () => <DiscardDemo />,
  },
];
