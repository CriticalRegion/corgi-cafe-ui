import { useState } from "react";
import { CopyIcon, SendIcon, UserPlusIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { MorphButton, useMorphStatus, type MorphStatus } from "@/registry/motion/morph-button";
import type { Demo } from "@/registry/types";

const wait = (ms: number, fail = false) => new Promise((res, rej) => window.setTimeout(fail ? rej : res, ms));

function SendDemo() {
  const ok = useMorphStatus();
  const bad = useMorphStatus(2600);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <MorphButton
        status={ok.status}
        icon={<SendIcon />}
        labels={{ idle: "Send invoice", loading: "Sending…", success: "Sent to Priya" }}
        onClick={() => ok.run(() => wait(1200))}
      />
      <MorphButton
        variant="outline"
        status={bad.status}
        labels={{ idle: "Sync to Xero", loading: "Syncing…", error: "Xero is unreachable" }}
        onClick={() => bad.run(() => wait(1200, true))}
      />
    </div>
  );
}

function StatesDemo() {
  const [status, setStatus] = useState<MorphStatus>("idle");
  return (
    <div className="flex flex-col items-center gap-5">
      <MorphButton status={status} icon={<UserPlusIcon />} labels={{ idle: "Invite 3 teammates", loading: "Sending invites…", success: "Invites sent", error: "2 emails bounced" }} />
      <div role="group" aria-label="Force a state" className="flex gap-1">
        {(["idle", "loading", "success", "error"] as const).map((s) => (
          <Button key={s} size="xs" variant={s === status ? "secondary" : "ghost"} aria-pressed={s === status} onClick={() => setStatus(s)}>
            {s}
          </Button>
        ))}
      </div>
    </div>
  );
}

function CopyDemo() {
  const copy = useMorphStatus(1500);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-2 pl-3">
      <code className="font-mono text-sm">hd_live_9f2c…41ab</code>
      <MorphButton size="sm" variant="secondary" status={copy.status} icon={<CopyIcon />} labels={{ idle: "Copy", loading: "Copy", success: "Copied" }} onClick={() => copy.run(() => wait(150))} />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Success and failure", description: "Click both. Width springs to each label; the state resets after two seconds.", render: () => <SendDemo /> },
  { name: "Every state", description: "Force each state to compare widths and colours.", render: () => <StatesDemo /> },
  { name: "Copy to clipboard", description: "The smallest useful case: a fast, confirmable action.", render: () => <CopyDemo /> },
];
