import { useEffect, useState } from "react";
import { PlayIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/registry/ai/reasoning";
import { StreamingText, useSimulatedStream } from "@/registry/ai/streaming-text";
import type { Demo } from "@/registry/types";

const THOUGHT = `The user wants to know whether to refund order #48213 in full. The order shipped on 3 November, and the carrier scan shows delivery on the 6th, so this is not a lost parcel.

Their message says the jacket arrived with a broken zip. Our policy covers manufacturing defects for 60 days with a full refund or replacement, and a photo is required. They attached one, and the zip pull is clearly detached from the slider.

So: full refund is allowed. A replacement is cheaper for us, but they asked for money back explicitly. Offer the refund and mention the replacement as an option.`;

const ANSWER =
  "Yes, refund order #48213 in full (€189.00). The broken zip counts as a manufacturing defect, it's within the 60-day window, and the photo confirms it. You could offer a replacement instead, but the customer asked for a refund.";

function LiveDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="w-full max-w-xl space-y-4">
      <Run key={run} />
      <Button size="sm" variant="outline" onClick={() => setRun((r) => r + 1)}>
        <PlayIcon />
        Replay
      </Button>
    </div>
  );
}

function Run() {
  const [answering, setAnswering] = useState(false);
  const thought = useSimulatedStream(THOUGHT, { interval: 22, onDone: () => setAnswering(true) });
  const answer = useSimulatedStream(ANSWER, { autoStart: false, delay: 200 });
  const { status, start } = answer;
  useEffect(() => {
    if (answering && status === "idle") start();
  }, [answering, status, start]);
  return (
    <div className="space-y-3">
      <Reasoning streaming={thought.isStreaming}>
        <ReasoningTrigger />
        <ReasoningContent>{thought.text}</ReasoningContent>
      </Reasoning>
      <StreamingText text={answer.text} streaming={answer.isStreaming} />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Thinks, then answers",
    description: "Opens while thinking with a live timer, then folds itself away one second after the answer starts.",
    layout: "padded",
    render: () => <LiveDemo />,
  },
  {
    name: "From a saved transcript",
    description: "Known duration, closed by default; the reader can open it.",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl space-y-3">
        <Reasoning duration={14}>
          <ReasoningTrigger />
          <ReasoningContent>{THOUGHT}</ReasoningContent>
        </Reasoning>
        <StreamingText text={ANSWER} />
      </div>
    ),
  },
  {
    name: "Open",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-xl">
        <Reasoning duration={6} defaultOpen>
          <ReasoningTrigger />
          <ReasoningContent>
            Two invoices match the amount (€2,400.00): INV-2291 from Lindqvist Studio and INV-2304 from Ortega Freight. Only Lindqvist is
            due this week, and the bank reference contains "LQS", so the payment belongs to INV-2291.
          </ReasoningContent>
        </Reasoning>
      </div>
    ),
  },
];
