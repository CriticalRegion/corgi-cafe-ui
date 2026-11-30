import { useState } from "react";
import { FileTextIcon, FolderIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup, usePanelRef } from "@/registry/layout/resizable-panels";

const THREADS = [
  ["Northwind Logistics", "Re: INV-2041 payment date", "9:42"],
  ["Kestrel Marine", "Customs docs for shipment 7718", "9:15"],
  ["Halden & Reyes LLP", "Retainer renewal 2027", "Yesterday"],
  ["Priya Raman", "Month-end close checklist", "Yesterday"],
  ["Tomás Ibarra", "Bank feed mapping question", "Mon"],
];

function Pane({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={"flex h-full flex-col overflow-hidden " + className}>
      <div className="flex h-10 shrink-0 items-center border-b px-4 font-display text-sm font-semibold">{title}</div>
      <div className="min-h-0 flex-1 overflow-auto">{children}</div>
    </div>
  );
}

function MailDemo() {
  return (
    <div className="h-96 w-full max-w-4xl overflow-hidden rounded-lg border bg-card shadow-raised">
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel defaultSize="32%" minSize="20%" maxSize="50%">
          <Pane title="Inbox">
            <ul className="divide-y">
              {THREADS.map(([who, subject, when], i) => (
                <li key={who}>
                  <button className={"block w-full px-4 py-3 text-left text-sm hover:bg-accent " + (i === 0 ? "bg-accent" : "")}>
                    <span className="flex justify-between gap-2">
                      <span className="truncate font-medium">{who}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{when}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-muted-foreground">{subject}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Pane>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize inbox" />
        <ResizablePanel defaultSize="68%" minSize="35%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="62%" minSize="30%">
              <Pane title="Re: INV-2041 payment date">
                <div className="space-y-3 p-4 text-sm leading-relaxed">
                  <p className="text-muted-foreground">Northwind Logistics · 9:42 AM</p>
                  <p>Hi Priya, we can release the $12,480.00 on Friday 4 December once the customs clearance is stamped. Does that work for your close?</p>
                  <p>Happy to send the signed proof of delivery today.</p>
                </div>
              </Pane>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize reply" />
            <ResizablePanel defaultSize="38%" minSize="20%">
              <Pane title="Reply">
                <textarea
                  aria-label="Reply message"
                  className="h-full w-full resize-none bg-transparent p-4 text-sm placeholder:text-muted-foreground"
                  placeholder="Friday works. Please attach the stamped proof of delivery."
                />
              </Pane>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function CollapsibleDemo() {
  const ref = usePanelRef();
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="w-full max-w-4xl">
      <div className="mb-2 flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          aria-pressed={collapsed}
          onClick={() => (collapsed ? ref.current?.expand() : ref.current?.collapse())}
        >
          {collapsed ? <PanelLeftOpenIcon /> : <PanelLeftCloseIcon />}
          {collapsed ? "Show files" : "Hide files"}
        </Button>
        <p className="text-xs text-muted-foreground">Or drag the handle past the minimum to collapse. Arrow keys resize the focused handle.</p>
      </div>
      <div className="h-80 overflow-hidden rounded-lg border bg-card shadow-raised">
        <ResizablePanelGroup orientation="horizontal">
          <ResizablePanel
            panelRef={ref}
            defaultSize="26%"
            minSize="16%"
            maxSize="40%"
            collapsible
            collapsedSize={0}
            onResize={(size) => setCollapsed(size.asPercentage === 0)}
          >
            <Pane title="Files">
              <ul className="p-2 text-sm">
                {["contracts", "invoices-2026", "tax", "payroll"].map((f) => (
                  <li key={f} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent">
                    <FolderIcon className="size-4 text-muted-foreground" />
                    {f}
                  </li>
                ))}
              </ul>
            </Pane>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize files" />
          <ResizablePanel>
            <Pane title="invoices-2026 / INV-2041.pdf">
              <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground">
                <FileTextIcon className="size-8" />
                INV-2041 · Northwind Logistics · 2 pages
              </div>
            </Pane>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}

export const demos: Demo[] = [
  {
    name: "Three-pane mail layout",
    description: "Nested groups: a horizontal split whose right side splits vertically. Drag, or Tab to a handle and use the arrow keys.",
    layout: "padded",
    render: () => <MailDemo />,
  },
  {
    name: "Collapsible sidebar pane",
    description: "Drag past the minimum or use the button; the panel collapses to zero and restores its previous width.",
    layout: "padded",
    render: () => <CollapsibleDemo />,
  },
];
