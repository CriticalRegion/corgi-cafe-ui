import { RotateCcwIcon, SquareIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { StreamingText, ThinkingLabel, useSimulatedStream } from "@/registry/ai/streaming-text";
import type { Demo } from "@/registry/types";

const ANSWER =
  "The Q3 churn spike is mostly one cohort. Teams that signed up through the June annual-plan promotion cancelled at 9.4%, against 2.1% for everyone else. " +
  "Their first-invoice date landed in the same week as the price change email, so the renewal looked like a surprise charge.\n\n" +
  "If you move their renewal reminder to 14 days before billing and restate the promotional price in it, the other cohorts suggest you would recover roughly two thirds of them.";

function LiveDemo() {
  const stream = useSimulatedStream(ANSWER);
  return (
    <div className="w-full max-w-xl space-y-4">
      <StreamingText text={stream.text} streaming={stream.isStreaming} />
      <div className="flex items-center gap-2">
        {stream.isStreaming ? (
          <Button size="sm" variant="outline" onClick={stream.stop}>
            <SquareIcon className="fill-current" />
            Stop generating
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={stream.start}>
            <RotateCcwIcon />
            Replay
          </Button>
        )}
        <span className="text-xs tabular-nums text-muted-foreground">
          {stream.text.length} / {ANSWER.length} characters
        </span>
      </div>
    </div>
  );
}

function WaitingDemo() {
  return (
    <div className="w-full max-w-xl space-y-3">
      <ThinkingLabel className="text-sm">Reading 14 support tickets…</ThinkingLabel>
      <StreamingText streaming text="" />
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Streaming answer",
    description: "Chunks arrive on a timer with a small first-token delay. Stop keeps the partial text.",
    layout: "padded",
    render: () => <LiveDemo />,
  },
  {
    name: "Waiting for the first token",
    description: "Before any text arrives: a shimmering status label and a lone caret.",
    layout: "padded",
    render: () => <WaitingDemo />,
  },
  {
    name: "Finished, UI font",
    description: "prose={false} for short machine output inside app chrome.",
    render: () => (
      <StreamingText
        prose={false}
        className="max-w-sm text-sm"
        text="Renamed 38 files and updated 112 imports. Nothing else changed."
      />
    ),
  },
];
