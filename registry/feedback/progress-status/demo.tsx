import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { ProgressStatus, Spinner } from "./index";

const steps = ["Validating file", "Matching vendors", "Reconciling ledger", "Posting entries", "Writing report"];
const TOTAL_ROWS = 1284;

/** Simulated import: each step takes a while, step 2 reports rows, step 1 is unmeasurable. */
function LiveImport() {
  const [current, setCurrent] = useState(0);
  const [value, setValue] = useState<number | undefined>(undefined);
  const [state, setState] = useState<"idle" | "running" | "done">("idle");
  const timer = useRef<number | undefined>(undefined);

  const stop = () => window.clearInterval(timer.current);
  useEffect(() => stop, []);

  const start = () => {
    stop();
    setState("running");
    setCurrent(0);
    setValue(undefined);
    let tick = 0;
    timer.current = window.setInterval(() => {
      tick += 1;
      if (tick < 8) return; // step 0 has no honest percentage: stay indeterminate for a moment
      const t = tick - 8;
      const step = 1 + Math.floor(t / 14);
      if (step >= steps.length) {
        stop();
        setState("done");
        return;
      }
      setCurrent(step);
      setValue(((t % 14) / 14) * 100);
    }, 220);
  };

  const running = state === "running";
  const rows = value === undefined ? 0 : Math.round((value / 100) * TOTAL_ROWS);
  return (
    <div className="w-full max-w-lg rounded-lg border bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Import bank-export-march.csv</p>
          <p className="text-xs text-muted-foreground">Meridian Credit Union, 1,284 rows</p>
        </div>
        <Button size="sm" onClick={start} disabled={running} variant={state === "idle" ? "default" : "outline"}>
          {state === "idle" ? "Start import" : running ? "Importing" : "Run again"}
        </Button>
      </div>
      {state === "idle" ? (
        <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">Nothing running. Start the import to watch each named step.</p>
      ) : (
        <ProgressStatus
          steps={steps}
          current={current}
          value={state === "done" ? 100 : value}
          status={state === "done" ? "done" : "running"}
          message="Imported 1,284 rows, 3 need review"
          detail={state === "done" ? "Finished in 0:09" : current === 1 || current === 2 ? `${rows.toLocaleString("en-US")} of ${TOTAL_ROWS.toLocaleString("en-US")} rows` : undefined}
          action={
            running ? (
              <Button size="xs" variant="ghost" onClick={() => { stop(); setState("idle"); }}>
                Cancel
              </Button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}

function Static() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="rounded-lg border bg-card p-5">
        <ProgressStatus steps={steps} current={2} value={63} detail="812 of 1,284 rows" />
      </div>
      <div className="rounded-lg border bg-card p-5">
        <ProgressStatus steps={steps} current={0} detail="Reading headers" />
      </div>
    </div>
  );
}

function DoneAndError() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="rounded-lg border bg-card p-5">
        <ProgressStatus steps={steps} current={4} status="done" message="Report ready: march-reconciliation.pdf" detail="Finished in 0:41" />
      </div>
      <div className="rounded-lg border bg-card p-5">
        <ProgressStatus
          steps={steps}
          current={3}
          value={38}
          status="error"
          message="Posting failed: period 2026-02 is locked"
          detail="487 of 1,284 rows posted before the stop"
          action={
            <Button size="xs" variant="outline">
              Retry
            </Button>
          }
        />
      </div>
    </div>
  );
}

function Spinners() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Spinner />
        Refreshing balances…
      </div>
      <div className="flex items-center gap-2">
        <Spinner className="size-5" label="Loading payees" />
        <span aria-hidden>Loading payees…</span>
      </div>
      <Button variant="outline" disabled>
        <Spinner />
        Syncing 4 accounts
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Live import", description: "Starts indeterminate (no percentage is invented), then reports rows per step.", layout: "padded", render: () => <LiveImport /> },
  { name: "Known and unknown", description: "Determinate at 63% in step 3; indeterminate for the unmeasurable first step.", layout: "padded", render: () => <Static /> },
  { name: "Done and failed", layout: "padded", render: () => <DoneAndError /> },
  { name: "Spinner", description: "For waits with no steps: label it or keep it beside text.", render: () => <Spinners /> },
];
