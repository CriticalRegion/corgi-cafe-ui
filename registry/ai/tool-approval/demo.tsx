import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/registry/actions/button";
import { ToolApproval, type ApprovalCall } from "@/registry/ai/tool-approval";
import type { Demo } from "@/registry/types";

const CALLS: Omit<ApprovalCall, "state">[] = [
  {
    id: "test",
    tool: "bash",
    title: "Run a command",
    input: "pnpm test --filter checkout",
    reason: "Check the checkout tests before changing the form.",
    output: ["checkout/cart.test.ts   6 passed", "checkout/form.test.ts   1 failed", "7 tests, 1 failure (412ms)"],
  },
  {
    id: "edit",
    tool: "write_file",
    title: "Edit a file",
    input: { path: "app/checkout/form.tsx" },
    reason: "Validate the postcode before submitting, instead of only checking it is present.",
    diff: {
      path: "app/checkout/form.tsx",
      hunks: [
        {
          start: 18,
          lines: [
            { type: "context", text: "  const onSubmit = (data: Address) => {" },
            { type: "remove", text: "    if (!data.postcode) {" },
            { type: "remove", text: '      return setError("Required");' },
            { type: "add", text: "    if (!isPostcode(data.postcode)) {" },
            { type: "add", text: '      return setError("Enter a valid postcode");' },
            { type: "context", text: "    }" },
            { type: "context", text: "    submit(data);" },
          ],
        },
      ],
    },
    output: ["Wrote app/checkout/form.tsx (+2 −2)"],
  },
  {
    id: "clean",
    tool: "bash",
    title: "Run a command",
    input: "rm -rf .next && pnpm build",
    reason: "Clear the stale build cache, then rebuild.",
    destructive: true,
    output: ["removed .next", "Creating an optimized production build", "Compiled in 8.4s"],
  },
];

/** Plays CALLS: each waits for a decision, then streams its output on a timer. */
function useCallPlayer() {
  const first = (): ApprovalCall[] => [{ ...CALLS[0], state: "approval-requested", output: [] }];
  const [calls, setCalls] = useState<ApprovalCall[]>(first);
  const always = useRef(new Set<string>());
  const update = useCallback((id: string, patch: Partial<ApprovalCall>) => {
    setCalls((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);
  const next = useCallback(() => {
    setCalls((list) => {
      const src = CALLS[list.length];
      if (!src) return list;
      const auto = always.current.has(src.tool) && !src.destructive;
      return [...list, { ...src, state: auto ? "approval-responded" : "approval-requested", output: [] }];
    });
  }, []);
  const running = calls.find((c) => c.state === "approval-responded");
  useEffect(() => {
    if (!running) return;
    const lines = CALLS.find((c) => c.id === running.id)?.output ?? [];
    const shown = running.output?.length ?? 0;
    const id = setTimeout(() => {
      if (shown < lines.length) update(running.id, { output: lines.slice(0, shown + 1) });
      else {
        update(running.id, { state: "output-available" });
        next();
      }
    }, 380);
    return () => clearTimeout(id);
  }, [running, update, next]);
  const respond = (id: string, approved: boolean, alwaysAllow: boolean) => {
    const src = CALLS.find((c) => c.id === id);
    if (alwaysAllow && src) always.current.add(src.tool);
    update(id, { state: approved ? "approval-responded" : "output-denied" });
    if (!approved) setTimeout(next, 240);
  };
  const reset = () => {
    always.current.clear();
    setCalls(first());
  };
  const finished = calls.length === CALLS.length && calls.every((c) => c.state !== "approval-requested" && c.state !== "approval-responded");
  return { calls, respond, reset, finished };
}

function PlayerDemo() {
  const p = useCallPlayer();
  return (
    <ToolApproval
      calls={p.calls}
      onRespond={p.respond}
      footer={
        p.finished && (
          <div className="flex justify-end px-1 pt-1.5">
            <Button size="xs" variant="ghost" onClick={p.reset}>
              Replay
            </Button>
          </div>
        )
      }
    />
  );
}

const DIFF_PENDING: ApprovalCall[] = [
  { ...CALLS[0], state: "output-available" },
  { ...CALLS[1], state: "approval-requested" },
  { ...CALLS[2], state: "approval-requested" },
];

const HISTORY: ApprovalCall[] = [
  { ...CALLS[0], state: "output-available" },
  { ...CALLS[1], state: "output-available" },
  { ...CALLS[2], state: "output-denied" },
  {
    id: "mail",
    tool: "send_email",
    title: "Send an email",
    input: { to: "ops@northwind.dev" },
    state: "output-error",
    output: ["SMTP 550: mailbox unavailable"],
  },
];

export const demos: Demo[] = [
  {
    name: "Approve as the agent works",
    description: "Allow the test run, review and apply the edit, then hold to allow the destructive rebuild. Esc denies.",
    layout: "padded",
    render: () => <PlayerDemo />,
  },
  {
    name: "Proposed edit with diff",
    layout: "padded",
    render: () => <ToolApproval calls={DIFF_PENDING} onRespond={() => {}} />,
  },
  {
    name: "Decided history",
    description: "Ran, edited, denied (struck through) and failed. Rows with output reopen on click.",
    layout: "padded",
    render: () => <ToolApproval calls={HISTORY} onRespond={() => {}} />,
  },
];
