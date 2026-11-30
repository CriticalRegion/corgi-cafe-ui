// ResizablePanels — adapted from shadcn/ui (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/resizable.tsx), a wrapper over react-resizable-panels by Brian
// Vaughn (MIT, https://github.com/bvaughn/react-resizable-panels, v4 API: Group, Panel, Separator).
// Changes: theme tokens, a 2px hit area that grows to a primary line while hovered, focused or
// dragged (via the library's data-separator attribute), a visible keyboard focus ring, and a
// larger grip. The library supplies the pointer and touch drag, arrow-key / Home / End resizing
// on the separator (role=separator with aria-valuenow), collapsible panels and layout persistence.
// Sizes: numbers are PIXELS, strings are percentages ("30%").
import { GripVerticalIcon } from "lucide-react";
import * as ResizablePrimitive from "react-resizable-panels";
import { cn } from "@/lib/utils";

function ResizablePanelGroup({ className, ...props }: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn("h-full w-full", className)}
      {...props}
    />
  );
}

function ResizablePanel(props: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />;
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  /** Show a grip in the middle of the separator. Recommended for touch. */
  withHandle?: boolean;
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "group/handle relative flex shrink-0 items-center justify-center bg-border transition-colors duration-150 ease-standard outline-none",
        // Vertical line between side-by-side panels (default, horizontal group).
        "aria-[orientation=vertical]:w-px aria-[orientation=vertical]:after:absolute aria-[orientation=vertical]:after:inset-y-0 aria-[orientation=vertical]:after:left-1/2 aria-[orientation=vertical]:after:w-2 aria-[orientation=vertical]:after:-translate-x-1/2",
        // Horizontal line between stacked panels.
        "aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:after:absolute aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:top-1/2 aria-[orientation=horizontal]:after:h-2 aria-[orientation=horizontal]:after:-translate-y-1/2",
        "data-[separator=hover]:bg-primary/60 data-[separator=active]:bg-primary focus-visible:bg-primary focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring",
        "aria-[orientation=vertical]:data-[separator=hover]:w-0.5 aria-[orientation=vertical]:data-[separator=active]:w-0.5",
        "aria-[orientation=horizontal]:data-[separator=hover]:h-0.5 aria-[orientation=horizontal]:data-[separator=active]:h-0.5",
        className,
      )}
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-5 w-3.5 items-center justify-center rounded-xs border bg-card text-muted-foreground shadow-raised group-aria-[orientation=horizontal]/handle:rotate-90">
          <GripVerticalIcon className="size-3" aria-hidden="true" />
        </div>
      )}
    </ResizablePrimitive.Separator>
  );
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup };
export { usePanelRef, useDefaultLayout } from "react-resizable-panels";
