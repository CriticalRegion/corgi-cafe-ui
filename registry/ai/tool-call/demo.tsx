import { useEffect, useState } from "react";
import { DatabaseIcon, GlobeIcon, MailIcon, PlayIcon, RotateCcwIcon, SearchIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { ToolCall, ToolCallGroup, type ToolCallState } from "@/registry/ai/tool-call";
import type { Demo } from "@/registry/types";

const TICKETS = {
  total: 3,
  results: [
    { id: "SUP-4471", subject: "Export to CSV times out on large workspaces", opened: "2026-11-24" },
    { id: "SUP-4502", subject: "CSV export stuck at 99%", opened: "2026-11-26" },
    { id: "SUP-4519", subject: "Export email never arrives", opened: "2026-11-27" },
  ],
};

function LifecycleDemo() {
  const [run, setRun] = useState(0);
  const [state, setState] = useState<ToolCallState>("pending");
  useEffect(() => {
    setState("pending");
    const a = setTimeout(() => setState("running"), 900);
    const b = setTimeout(() => setState("done"), 2900);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [run]);
  return (
    <div className="w-full max-w-xl space-y-3">
      <ToolCall
        name="search_tickets"
        title="Search support tickets"
        icon={<SearchIcon />}
        state={state}
        defaultOpen
        input={{ query: "csv export", status: "open", since: "2026-11-20" }}
        output={state === "done" ? TICKETS : undefined}
        duration={1984}
      />
      <Button size="sm" variant="outline" onClick={() => setRun((r) => r + 1)}>
        <PlayIcon />
        Replay
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Pending, running, done",
    description: "Preparing while arguments stream, Running with a spinner, then Done with output and a duration.",
    layout: "padded",
    render: () => <LifecycleDemo />,
  },
  {
    name: "Every state",
    layout: "padded",
    render: () => (
      <ToolCallGroup className="max-w-xl">
        <ToolCall name="fetch_url" title="Read page" icon={<GlobeIcon />} state="done" duration={640} input={{ url: "https://status.northwind.dev/incidents/1182" }} output="Degraded performance on exports (resolved 09:42 UTC)." />
        <ToolCall name="run_sql" title="Query warehouse" icon={<DatabaseIcon />} state="running" input={{ sql: "SELECT plan, count(*) FROM accounts GROUP BY plan" }} />
        <ToolCall name="draft_email" title="Draft email" icon={<MailIcon />} state="pending" input={{ to: "dana.okafor@northwind.dev" }} />
        <ToolCall name="send_slack" title="Post to #billing" state="cancelled" input={{ channel: "#billing" }} />
      </ToolCallGroup>
    ),
  },
  {
    name: "Error with retry",
    description: "Errors open by default so the reason is visible without a click.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <ToolCall
          name="run_sql"
          title="Query warehouse"
          icon={<DatabaseIcon />}
          state="error"
          duration={30_000}
          input={{ sql: "SELECT * FROM events WHERE created_at > now() - interval '90 days'" }}
          error={"canceling statement due to statement timeout (30s)\nHint: add a date partition filter or a LIMIT."}
          footer={
            <Button size="xs" variant="outline">
              <RotateCcwIcon />
              Retry with LIMIT 10000
            </Button>
          }
        />
      </div>
    ),
  },
];
