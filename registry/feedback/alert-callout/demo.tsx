import { useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "./index";

function Variants() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert variant="info">
        <AlertTitle>Statements post on the 1st</AlertTitle>
        <AlertDescription>Charges made after 18:00 UTC on 31 March appear on the April statement.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <AlertTitle>Bank account verified</AlertTitle>
        <AlertDescription>Payouts to Meridian Credit Union ending 8802 are now enabled.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Tax ID missing for 3 vendors</AlertTitle>
        <AlertDescription>Add a W-9 before 15 April or payments to them will be held.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Review vendors
          </Button>
        </AlertAction>
      </Alert>
      <Alert variant="danger">
        <AlertTitle>Payment of $12,640.00 failed</AlertTitle>
        <AlertDescription>Northwind Logistics: the account was closed. No funds left your balance.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="destructive">
            Update payee
          </Button>
          <Button size="sm" variant="ghost">
            View details
          </Button>
        </AlertAction>
      </Alert>
    </div>
  );
}

function Dismissible() {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-full max-w-xl">
      {open ? (
        <Alert variant="info" onDismiss={() => setOpen(false)}>
          <AlertTitle>New: bulk approve</AlertTitle>
          <AlertDescription>Select up to 50 invoices and approve them in one step. Find it under the checkbox menu.</AlertDescription>
        </Alert>
      ) : (
        <div className="flex items-center gap-3 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          Dismissed.
          <Button size="xs" variant="outline" onClick={() => setOpen(true)}>
            Show again
          </Button>
        </div>
      )}
    </div>
  );
}

function TitleOnly() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Alert variant="success">
        <AlertTitle>Receipt copied to your inbox</AlertTitle>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Draft is not visible to customers yet</AlertTitle>
      </Alert>
      <Alert variant="danger" icon={null}>
        <AlertTitle>Passwords do not match</AlertTitle>
        <AlertDescription>Use the same password in both fields.</AlertDescription>
      </Alert>
    </div>
  );
}

function Narrow() {
  return (
    <div className="w-[21rem] max-w-full">
      <Alert variant="danger" onDismiss={() => undefined}>
        <AlertTitle>Webhook endpoint returned 502</AlertTitle>
        <AlertDescription>We retried 3 times over 12 minutes. Events from 14:02 to 14:14 UTC were not delivered.</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline">
            Replay events
          </Button>
        </AlertAction>
      </Alert>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Four severities", description: "Info and success are polite status regions; warning and danger are assertive alerts.", render: () => <Variants /> },
  { name: "Dismissible", description: "Only for notices that can safely be ignored.", render: () => <Dismissible /> },
  { name: "Title only and no icon", render: () => <TitleOnly /> },
  { name: "Narrow, with actions", description: "Fits a 375px screen without losing the action.", render: () => <Narrow /> },
];
