import { useEffect, useRef, useState } from "react";
import { GlobeIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { PromptComposer, type ComposerModel, type ComposerStatus } from "@/registry/ai/prompt-composer";
import type { Demo } from "@/registry/types";

const MODELS: ComposerModel[] = [
  { id: "sonnet", label: "Atlas 4", description: "Balanced. Best for most questions." },
  { id: "haiku", label: "Atlas 4 Mini", description: "Fastest replies, shorter answers.", badge: "Fast" },
  { id: "opus", label: "Atlas 4 Pro", description: "Deep reasoning for hard problems.", badge: "New" },
];

function SendAndStopDemo() {
  const [status, setStatus] = useState<ComposerStatus>("ready");
  const [log, setLog] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const stop = () => {
    timers.current.forEach(clearTimeout);
    setStatus("ready");
    setLog((l) => (l ? `${l} (stopped)` : l));
  };
  return (
    <div className="w-full max-w-2xl space-y-3">
      <PromptComposer
        models={MODELS}
        status={status}
        onStop={stop}
        placeholder="Ask about your Q3 revenue report"
        onSubmit={({ text, model, attachments }) => {
          setLog(`Sent to ${model}: "${text}"${attachments.length ? ` with ${attachments.length} file(s)` : ""}`);
          setStatus("submitted");
          timers.current.push(setTimeout(() => setStatus("streaming"), 900));
          timers.current.push(setTimeout(() => setStatus("ready"), 4200));
        }}
      />
      <p className="px-1 text-xs text-muted-foreground" aria-live="polite">
        {log ?? "Type and press Enter. While it 'generates', the send button becomes Stop (or press Esc)."}
      </p>
    </div>
  );
}

function WebToggle() {
  const [on, setOn] = useState(true);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-pressed={on}
      onClick={() => setOn((v) => !v)}
      className="gap-1.5 px-2 text-muted-foreground aria-pressed:bg-info-soft aria-pressed:text-info"
    >
      <GlobeIcon />
      Search
    </Button>
  );
}

export const demos: Demo[] = [
  {
    name: "Send, then stop",
    description: "Autosizing box, model picker, keyboard hint. Submit simulates submitted then streaming.",
    layout: "padded",
    render: () => <SendAndStopDemo />,
  },
  {
    name: "With attachments and a tool toggle",
    description: "Paste or drop files too. Backspace in an empty box removes the last chip.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <PromptComposer
          models={MODELS}
          defaultModel="opus"
          tools={<WebToggle />}
          defaultValue="Compare these two term sheets and list every clause where the liquidation preference differs."
          defaultAttachments={[
            { id: "a1", name: "Halcyon-SeriesA-termsheet.pdf", size: 412_331, type: "application/pdf" },
            { id: "a2", name: "Northbeam-SeriesA-v3.docx", size: 88_120, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
          ]}
        />
      </div>
    ),
  },
  {
    name: "Error from the last send",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <PromptComposer
          status="error"
          defaultValue="Summarise yesterday's incident channel"
          error="Couldn't reach the model (timed out after 30s). Your message is still here; try again."
        />
      </div>
    ),
  },
  {
    name: "Disabled with a reason",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-2xl">
        <PromptComposer
          disabled
          models={MODELS}
          placeholder="Messaging paused"
          disabledReason="Daily limit reached. Resets at 14:00."
        />
      </div>
    ),
  },
];
