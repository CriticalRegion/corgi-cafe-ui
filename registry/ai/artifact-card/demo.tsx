import { useState } from "react";
import { CopyIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { ArtifactCard, FileChip } from "@/registry/ai/artifact-card";
import type { Demo } from "@/registry/types";

function DocPreview() {
  return (
    <div className="w-[115%] scale-[0.82] space-y-1.5 font-display text-foreground">
      <p className="text-lg font-semibold">Pricing change: customer FAQ</p>
      <p className="text-[0.8rem] leading-snug text-muted-foreground">
        From 1 January 2027 the Team plan moves from €12 to €14 per seat. Existing annual contracts keep their price until renewal, and
        anyone who renews before 31 December locks in today's rate for another year.
      </p>
      <p className="text-[0.8rem] leading-snug text-muted-foreground">Why is the price changing? We added SSO, audit logs and…</p>
    </div>
  );
}

function ChartPreview() {
  const bars = [42, 55, 48, 63, 71, 66, 84, 79, 92];
  return (
    <div className="flex h-28 items-end gap-2 pt-2">
      {bars.map((h, i) => (
        <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%`, background: i === bars.length - 1 ? "var(--chart-1)" : "color-mix(in oklab, var(--chart-1) 35%, transparent)" }} />
      ))}
    </div>
  );
}

function CodePreview() {
  return (
    <pre className="font-mono text-[0.7rem] leading-5 text-muted-foreground">
      <span className="text-[var(--chart-1)]">export async function</span> <span className="text-foreground">reconcile</span>(payouts, txns) {"{"}
      {"\n"}  <span className="text-[var(--chart-1)]">const</span> byRef = <span className="text-[var(--chart-1)]">new</span> Map(txns.map(t ={">"} [t.ref, t]));
      {"\n"}  <span className="text-[var(--chart-1)]">return</span> payouts.map(p ={">"} ({"{"} ...p, match: byRef.get(p.ref) {"}"}));
      {"\n"}{"}"}
    </pre>
  );
}

function GeneratingDemo() {
  const [status, setStatus] = useState<"generating" | "ready">("generating");
  return (
    <div className="w-full max-w-md space-y-3">
      <ArtifactCard
        kind="document"
        title="Pricing change: customer FAQ"
        meta="Document · 2 pages"
        version="v1"
        status={status}
        preview={<DocPreview />}
        onOpen={() => {}}
        onDownload={() => {}}
      />
      <Button size="sm" variant="outline" onClick={() => setStatus((s) => (s === "ready" ? "generating" : "ready"))}>
        {status === "ready" ? "Show generating" : "Finish generating"}
      </Button>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Document, chart and code",
    layout: "padded",
    render: () => (
      <div className="grid w-full max-w-4xl items-start gap-4 md:grid-cols-2">
        <ArtifactCard kind="document" title="Pricing change: customer FAQ" meta="Document · 2 pages · edited 3 min ago" version="v3" preview={<DocPreview />} onOpen={() => {}} onDownload={() => {}} />
        <ArtifactCard kind="chart" title="Weekly active teams, Q3" meta="Chart · 9 weeks · +118%" preview={<ChartPreview />} onOpen={() => {}} onDownload={() => {}} />
        <ArtifactCard
          kind="code"
          title="reconcile.ts"
          meta="TypeScript · 182 lines"
          version="v2"
          preview={<CodePreview />}
          onOpen={() => {}}
          actions={
            <Button size="icon-sm" variant="ghost" aria-label="Copy code" className="text-muted-foreground hover:text-foreground">
              <CopyIcon />
            </Button>
          }
        />
        <ArtifactCard kind="spreadsheet" title="November payouts.xlsx" meta="Spreadsheet · 418 rows" onOpen={() => {}} onDownload={() => {}} />
      </div>
    ),
  },
  {
    name: "Generating",
    description: "Skeleton preview, spinner icon and aria-busy until the file is ready.",
    layout: "padded",
    render: () => <GeneratingDemo />,
  },
  {
    name: "Failed",
    layout: "padded",
    render: () => (
      <ArtifactCard
        kind="slides"
        title="Board update, December"
        status="error"
        error="Stopped at slide 6: the revenue chart data is missing."
        preview={<ChartPreview />}
        onRetry={() => {}}
      />
    ),
  },
  {
    name: "File chips",
    description: "Attachments inside a user message.",
    render: () => (
      <div className="flex flex-wrap gap-2">
        <FileChip href="#/" name="Halcyon-SeriesA-termsheet.pdf" meta="PDF · 403 KB" />
        <FileChip href="#/" kind="spreadsheet" name="cap-table-2026-11.xlsx" meta="Spreadsheet · 64 KB" />
        <FileChip href="#/" kind="image" name="whiteboard-photo.jpg" meta="Image · 2.1 MB" />
      </div>
    ),
  },
];
