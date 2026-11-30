import { BoldIcon, ItalicIcon, LinkIcon, PanelLeftIcon, SearchIcon, UnderlineIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Tooltip, TooltipContent, TooltipKbd, TooltipProvider, TooltipTrigger } from "@/registry/overlays/tooltip";

function IconTip({ label, kbd, children }: { label: string; kbd?: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {label}
        {kbd && <TooltipKbd>{kbd}</TooltipKbd>}
      </TooltipContent>
    </Tooltip>
  );
}

export const demos: Demo[] = [
  {
    name: "Icon toolbar",
    description: "Hover or focus an icon. The first tooltip waits 200ms; moving to a neighbour shows the next instantly.",
    render: () => (
      <TooltipProvider>
        <div className="flex items-center gap-1 rounded-lg border bg-card p-1 shadow-raised">
          <IconTip label="Bold" kbd="⌘B">
            <BoldIcon />
          </IconTip>
          <IconTip label="Italic" kbd="⌘I">
            <ItalicIcon />
          </IconTip>
          <IconTip label="Underline" kbd="⌘U">
            <UnderlineIcon />
          </IconTip>
          <span className="mx-1 h-5 w-px bg-border" />
          <IconTip label="Insert link" kbd="⌘K">
            <LinkIcon />
          </IconTip>
        </div>
      </TooltipProvider>
    ),
  },
  {
    name: "Placement and disabled trigger",
    description: "A disabled button cannot receive hover, so wrap it in a focusable span and explain why it is unavailable.",
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-6 py-10">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Search">
              <SearchIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Search invoices <TooltipKbd>/</TooltipKbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Toggle sidebar">
              <PanelLeftIcon />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">Collapse sidebar</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={0} className="inline-flex rounded-md">
              <Button disabled>Publish report</Button>
            </span>
          </TooltipTrigger>
          <TooltipContent side="top">Resolve 3 reconciliation errors before publishing</TooltipContent>
        </Tooltip>
      </div>
    ),
  },
];
