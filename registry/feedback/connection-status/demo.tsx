import { useEffect, useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { ConnectionStatus, useOnlineStatus, type ConnectionState } from "./index";

function AllStates() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ConnectionStatus state="online" detail="38 ms" />
      <ConnectionStatus state="connecting" detail="attempt 2" />
      <ConnectionStatus state="degraded" detail="1.2 s latency" />
      <ConnectionStatus state="offline" detail="since 09:14" onRetry={() => undefined} />
    </div>
  );
}

const cycle: ConnectionState[] = ["online", "degraded", "offline", "connecting", "online"];

function Simulator() {
  const [i, setI] = useState(0);
  const [retry, setRetry] = useState(8);
  const state = cycle[i];

  useEffect(() => {
    if (state !== "offline") return;
    setRetry(8);
    const t = window.setInterval(() => setRetry((r) => Math.max(0, r - 1)), 1000);
    return () => window.clearInterval(t);
  }, [state]);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between rounded-lg border bg-card px-4 py-3">
        <div>
          <p className="text-sm font-medium">Warehouse scanner 14</p>
          <p className="text-xs text-muted-foreground">Dock B, firmware 3.8.2</p>
        </div>
        <ConnectionStatus
          state={state}
          detail={state === "offline" ? `retry in ${retry} s` : state === "degraded" ? "1.2 s" : state === "online" ? "38 ms" : undefined}
          onRetry={() => setI(3)}
        />
      </div>
      <Button size="sm" variant="outline" onClick={() => setI((v) => (v + 1) % cycle.length)} className="self-start">
        Next state ({state})
      </Button>
    </div>
  );
}

function Compact() {
  return (
    <div className="flex items-center gap-4 rounded-lg border bg-card px-4 py-2.5 text-sm">
      <span className="font-medium">Live orders</span>
      <ConnectionStatus compact state="online" detail="38 ms" />
      <ConnectionStatus compact state="degraded" detail="1.2 s" />
      <ConnectionStatus compact state="offline" />
    </div>
  );
}

function Browser() {
  const online = useOnlineStatus();
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm">
      Your browser reports
      <ConnectionStatus state={online ? "online" : "offline"} label={online ? "Online" : "Offline"} />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Four states", render: () => <AllStates /> },
  { name: "Simulator", description: "Steps through live, slow, offline (with countdown and retry) and reconnecting.", render: () => <Simulator /> },
  { name: "Compact dots", description: "Dot-only for toolbars; the text is still read out.", render: () => <Compact /> },
  { name: "Browser online status", render: () => <Browser /> },
];
