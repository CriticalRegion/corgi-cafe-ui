// Adapted from Kokonut UI `ai-tool-approval.tsx` and the diff hunk from `ai-diff-review.tsx`
// (MIT, Copyright (c) 2025 kokonutUI). Kept: one pending decision at a time with "1 of N waiting",
// decided calls folding into one-line trace rows whose output can be reopened, Escape to deny,
// focus moving to the next card after a keyboard decision, "Don't ask again for <tool>", and
// press-and-hold to allow destructive calls. Changed: every zinc/red/emerald literal swapped for
// theme tokens, the built-in demo player moved out to demo.tsx (the component is fully
// controlled), a unified diff view for file edits (+/- counts in the header), the shared Button,
// and Motion durations from lib/motion with MotionConfig reducedMotion="user".
import * as React from "react";
import { ChevronRightIcon, FilePenIcon, GlobeIcon, SendIcon, SquareTerminalIcon, WrenchIcon } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";
import { Button } from "@/registry/actions/button";

/** Same names as AI SDK tool-part states, so a part can be passed straight through. */
type ApprovalState = "approval-requested" | "approval-responded" | "output-available" | "output-denied" | "output-error";

interface DiffLine {
  type: "add" | "remove" | "context";
  text: string;
}
interface DiffHunk {
  /** First line number of the hunk in the new file. */
  start: number;
  lines: DiffLine[];
}

interface ApprovalCall {
  id: string;
  /** Tool name such as `bash` or `write_file`. Picks the icon and verbs. */
  tool: string;
  /** What the agent wants to do, in plain words: "Edit a file". */
  title: string;
  /** A command shows as code; an object shows as fields. */
  input: string | Record<string, string | number | boolean>;
  /** Proposed edit. Shown as a diff instead of the input fields' values. */
  diff?: { path: string; hunks: DiffHunk[] };
  /** Why the agent wants this. */
  reason?: string;
  /** Needs press-and-hold, and is never auto-approved. */
  destructive?: boolean;
  state: ApprovalState;
  /** Output lines, streamed while running and kept once done. */
  output?: string[];
  icon?: React.ReactNode;
}

const HOLD_MS = 900;
const TERMINAL = /bash|shell|terminal|exec|command/;
const FILE = /write|edit|file|patch/;
const WEB = /fetch|web|browse|http|search/;
const SEND = /mail|send|message|post/;

function ToolIcon({ call }: { call: ApprovalCall }) {
  if (call.icon) return <>{call.icon}</>;
  const n = call.tool.toLowerCase();
  const cls = "size-4";
  if (TERMINAL.test(n)) return <SquareTerminalIcon aria-hidden="true" className={cls} />;
  if (FILE.test(n)) return <FilePenIcon aria-hidden="true" className={cls} />;
  if (WEB.test(n)) return <GlobeIcon aria-hidden="true" className={cls} />;
  if (SEND.test(n)) return <SendIcon aria-hidden="true" className={cls} />;
  return <WrenchIcon aria-hidden="true" className={cls} />;
}

const summary = (call: ApprovalCall) =>
  call.diff?.path ?? (typeof call.input === "string" ? call.input : Object.values(call.input)[0]?.toString());

const diffCounts = (hunks: DiffHunk[]) =>
  hunks.reduce(
    (acc, h) => {
      for (const l of h.lines) {
        if (l.type === "add") acc.added++;
        if (l.type === "remove") acc.removed++;
      }
      return acc;
    },
    { added: 0, removed: 0 },
  );

const LINE_STYLE: Record<DiffLine["type"], string> = {
  add: "bg-success-soft text-foreground",
  remove: "bg-destructive-soft text-foreground",
  context: "text-muted-foreground",
};
const LINE_SIGN: Record<DiffLine["type"], string> = { add: "+", remove: "−", context: " " };

function Diff({ path, hunks }: { path: string; hunks: DiffHunk[] }) {
  const { added, removed } = diffCounts(hunks);
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background">
      <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-3 py-1.5 text-xs">
        <span className="min-w-0 truncate font-mono text-foreground">{path}</span>
        <span className="ml-auto shrink-0 font-mono tabular-nums">
          <span className="text-success">+{added}</span> <span className="text-destructive">−{removed}</span>
        </span>
      </div>
      <div className="max-h-64 overflow-auto">
        {hunks.map((hunk, h) => {
          let n = hunk.start;
          return (
            <div key={h} className={cn("w-max min-w-full py-1", h > 0 && "border-t border-dashed border-border")}>
              {hunk.lines.map((line, i) => {
                const num = line.type === "remove" ? null : n;
                if (line.type !== "remove") n++;
                return (
                  <div key={i} className={cn("flex font-mono text-xs leading-5", LINE_STYLE[line.type])}>
                    <span aria-hidden="true" className="w-9 shrink-0 pr-2 text-right text-muted-foreground/70 tabular-nums select-none">
                      {num}
                    </span>
                    <span
                      className={cn(
                        "w-4 shrink-0 text-center select-none",
                        line.type === "add" && "text-success",
                        line.type === "remove" && "text-destructive",
                      )}
                    >
                      <span className="sr-only">{line.type === "add" ? "added" : line.type === "remove" ? "removed" : ""}</span>
                      <span aria-hidden="true">{LINE_SIGN[line.type]}</span>
                    </span>
                    <span className="pr-3 whitespace-pre">{line.text || " "}</span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Input({ input }: { input: ApprovalCall["input"] }) {
  if (typeof input === "string") {
    return (
      <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 px-3 py-2.5 font-mono text-[0.8125rem] leading-relaxed break-all whitespace-pre-wrap text-foreground">
        <span aria-hidden="true" className="text-muted-foreground select-none">
          ${" "}
        </span>
        {input}
      </pre>
    );
  }
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-lg border border-border bg-muted/50 px-3 py-2.5 text-[0.8125rem]">
      {Object.entries(input).map(([k, v]) => (
        <div className="contents" key={k}>
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="min-w-0 truncate font-mono text-foreground">{String(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Allow for destructive calls: the fill wipes across while held and runs back if let go early. */
function HoldToAllow({ onConfirm }: { onConfirm: () => void }) {
  const [holding, setHolding] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = () => {
    if (timer.current) clearTimeout(timer.current);
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      onConfirm();
    }, HOLD_MS);
  };
  const stop = () => {
    setHolding(false);
    if (timer.current) clearTimeout(timer.current);
  };
  React.useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const label = "Hold to allow";
  return (
    <button
      type="button"
      aria-label="Allow. Press and hold to confirm"
      className="relative h-8 overflow-hidden rounded-md bg-destructive-soft px-3.5 text-sm font-medium text-destructive ring-1 ring-destructive/25 select-none focus-visible:outline-destructive"
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
    >
      {label}
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-destructive text-destructive-foreground"
        style={{
          clipPath: holding ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
          transition: holding ? `clip-path ${HOLD_MS}ms linear` : "clip-path 200ms var(--ease-emphasized)",
        }}
      >
        {label}
      </span>
    </button>
  );
}

function ApprovalCard({ call, onRespond }: { call: ApprovalCall; onRespond: (approved: boolean, always: boolean) => void }) {
  const [always, setAlways] = React.useState(false);
  const alwaysId = React.useId();
  const titleId = React.useId();
  return (
    <section
      aria-labelledby={titleId}
      data-call-id={call.id}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") onRespond(false, false);
      }}
      className="rounded-lg border border-border bg-card p-3 text-card-foreground shadow-raised outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <header className="mb-2.5 flex items-center gap-2">
        <span className={cn("flex size-4 shrink-0 items-center justify-center", call.destructive ? "text-destructive" : "text-primary")}>
          <ToolIcon call={call} />
        </span>
        <h3 id={titleId} className="text-sm font-medium">
          {call.title}
        </h3>
        <span className="font-mono text-xs text-muted-foreground">{call.tool}</span>
        {call.destructive && (
          <span className="ml-auto rounded-full bg-destructive-soft px-2 py-0.5 text-[0.6875rem] font-medium text-destructive">Destructive</span>
        )}
      </header>
      {call.diff ? <Diff path={call.diff.path} hunks={call.diff.hunks} /> : <Input input={call.input} />}
      {call.reason && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{call.reason}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {call.destructive ? (
          <span className="text-xs text-muted-foreground">Asks every time</span>
        ) : (
          <label htmlFor={alwaysId} className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
            <input
              id={alwaysId}
              type="checkbox"
              checked={always}
              onChange={(e) => setAlways(e.target.checked)}
              className="size-3.5 rounded-sm accent-primary"
            />
            Don't ask again for <code className="font-mono text-foreground">{call.tool}</code>
          </label>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => onRespond(false, false)}>
            Deny
          </Button>
          {call.destructive ? <HoldToAllow onConfirm={() => onRespond(true, false)} /> : (
            <Button size="sm" onClick={() => onRespond(true, always)}>
              {call.diff ? "Apply edit" : "Allow"}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

function StatusIcon({ state }: { state: ApprovalState }) {
  if (state === "approval-responded") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5 animate-spin [animation-duration:0.8s] motion-reduce:animate-none">
        <circle cx="8" cy="8" r="6.25" strokeWidth="1.5" className="stroke-border" />
        <path d="M8 1.75a6.25 6.25 0 0 1 6.25 6.25" strokeLinecap="round" strokeWidth="1.5" className="stroke-foreground" />
      </svg>
    );
  }
  if (state === "output-available") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-3.5 text-success">
        <motion.path
          d="M3.5 8.5 6.5 11.5 12.5 4.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: duration.slow, ease: ease.emphasized }}
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={cn("size-3.5", state === "output-error" ? "text-destructive" : "text-muted-foreground")}>
      <path d="M4.5 4.5l7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function verbOf(call: ApprovalCall) {
  const n = call.tool.toLowerCase();
  const [running, done] = TERMINAL.test(n)
    ? ["Running", "Ran"]
    : FILE.test(n)
      ? ["Editing", "Edited"]
      : WEB.test(n)
        ? ["Fetching", "Fetched"]
        : SEND.test(n)
          ? ["Sending", "Sent"]
          : ["Using", "Used"];
  if (call.state === "approval-responded") return running;
  if (call.state === "output-denied") return "Denied";
  if (call.state === "output-error") return "Failed";
  return done;
}

function TraceLine({ call }: { call: ApprovalCall }) {
  const running = call.state === "approval-responded";
  const hasOutput = Boolean(call.output?.length) && call.state !== "output-denied";
  const [open, setOpen] = React.useState(false);
  const outputId = React.useId();
  const show = hasOutput && (running || open);
  const denied = call.state === "output-denied";
  return (
    <div>
      <button
        type="button"
        aria-controls={hasOutput ? outputId : undefined}
        aria-expanded={hasOutput ? show : undefined}
        disabled={!hasOutput || running}
        onClick={() => setOpen((v) => !v)}
        className="group/line flex w-full items-center gap-2.5 rounded-md py-1.5 text-left text-[0.8125rem] leading-5 disabled:cursor-default"
      >
        <span className="flex size-4 shrink-0 items-center justify-center">
          <StatusIcon state={call.state} />
        </span>
        <span className={cn("shrink-0", denied ? "text-muted-foreground" : "text-foreground/80")}>{verbOf(call)}</span>
        <code
          className={cn(
            "min-w-0 truncate font-mono text-[0.78rem]",
            denied ? "text-muted-foreground line-through decoration-border" : "text-foreground",
          )}
        >
          {summary(call)}
        </code>
        {hasOutput && !running && (
          <ChevronRightIcon
            aria-hidden="true"
            className={cn("ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-emphasized group-hover/line:text-foreground", open && "rotate-90")}
          />
        )}
      </button>
      <AnimatePresence initial={false}>
        {show && (
          <motion.div
            id={outputId}
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: duration.base, ease: ease.emphasized }}
          >
            <pre className="mb-1.5 ml-6.5 overflow-x-auto rounded-md border border-border bg-card px-3 py-2 font-mono text-xs leading-5 text-muted-foreground">
              {call.output?.join("\n")}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type ToolApprovalProps = {
  /** The conversation's tool calls, oldest first. */
  calls: ApprovalCall[];
  /** `always` is true when the user chose to stop asking for this tool. */
  onRespond: (id: string, approved: boolean, always: boolean) => void;
  className?: string;
  /** Rendered under the stack (e.g. a Replay or Undo control). */
  footer?: React.ReactNode;
};

function ToolApproval({ calls, onRespond, className, footer }: ToolApprovalProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const refocus = React.useRef(false);
  const [mounted] = React.useState(() => new Set(calls.filter((c) => c.state !== "approval-requested").map((c) => c.id)));
  const pending = calls.filter((c) => c.state === "approval-requested");
  const decided = calls.filter((c) => c.state !== "approval-requested");
  const current = pending[0];

  const respond = (id: string, approved: boolean, always: boolean) => {
    refocus.current = Boolean(root.current?.contains(document.activeElement));
    onRespond(id, approved, always);
  };

  const currentId = current?.id;
  React.useEffect(() => {
    if (!currentId || !refocus.current) return;
    refocus.current = false;
    const focused = document.activeElement;
    if (focused && focused !== document.body && !root.current?.contains(focused)) return;
    root.current?.querySelector<HTMLElement>(`[data-call-id="${CSS.escape(currentId)}"]`)?.focus();
  }, [currentId]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={root} data-slot="tool-approval" className={cn("w-full max-w-lg", className)}>
        <div className="rounded-xl bg-muted p-1.5">
          {decided.length > 0 && (
            <div className="px-2.5 pt-1 pb-1.5">
              {decided.map((call) => (
                <motion.div
                  key={call.id}
                  initial={mounted.has(call.id) ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: duration.base, ease: ease.emphasized }}
                >
                  <TraceLine call={call} />
                </motion.div>
              ))}
            </div>
          )}
          <AnimatePresence initial={false} mode="popLayout">
            {current ? (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: duration.base, ease: ease.emphasized }}
              >
                {pending.length > 1 && (
                  <p className="px-2.5 pb-1.5 text-xs text-muted-foreground tabular-nums">1 of {pending.length} waiting</p>
                )}
                <ApprovalCard call={current} onRespond={(approved, always) => respond(current.id, approved, always)} />
              </motion.div>
            ) : null}
          </AnimatePresence>
          {footer}
        </div>
      </div>
    </MotionConfig>
  );
}

export { ToolApproval, type ToolApprovalProps, type ApprovalCall, type ApprovalState, type DiffHunk, type DiffLine };
