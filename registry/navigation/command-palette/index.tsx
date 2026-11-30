// CommandPalette — adapted from shadcn/ui (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/command.tsx), a styled wrapper over cmdk by Dip / Paco Coursey
// (MIT, https://github.com/dip/cmdk). Changes: theme tokens, composed on this registry's Dialog,
// a fixed-height list so the dialog does not jump while filtering, a styled empty state, a loading
// slot, `CommandFooter` hint bar, `CommandKbd` chips, and `useCommandHotkey` (Cmd or Ctrl + K).
// cmdk supplies fuzzy filtering, arrow/Home/End/Ctrl-N/P navigation, Enter to run, grouping,
// aria-activedescendant and the listbox roles; the Dialog supplies the focus trap and Escape.
import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { SearchIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/registry/overlays/dialog";
import { cn } from "@/lib/utils";

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("flex h-full w-full flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground", className)}
      {...props}
    />
  );
}

type CommandDialogProps = React.ComponentProps<typeof Dialog> & {
  /** Accessible name; visually hidden. */
  title?: string;
  description?: string;
  className?: string;
  portalContainer?: HTMLElement | null;
  overlayClassName?: string;
  /** Props passed to the inner cmdk Command (label, filter, shouldFilter, loop). */
  commandProps?: React.ComponentProps<typeof CommandPrimitive>;
};

function CommandDialog({
  title = "Command palette",
  description = "Search for a command or page and press Enter to run it.",
  children,
  className,
  portalContainer,
  overlayClassName,
  commandProps,
  ...props
}: CommandDialogProps) {
  return (
    <Dialog {...props}>
      <DialogContent
        showCloseButton={false}
        portalContainer={portalContainer}
        overlayClassName={overlayClassName}
        className={cn("gap-0 overflow-hidden p-0 sm:max-w-xl", className)}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Command
          {...commandProps}
          className={cn(
            "rounded-none **:data-[slot=command-input-wrapper]:h-12 [&_[cmdk-group-heading]]:px-2",
            commandProps?.className,
          )}
        >
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="flex h-11 items-center gap-2.5 border-b px-4">
      <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "flex h-10 w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** Fixed height by default so the surrounding dialog does not resize while the user types. */
function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn("h-72 scroll-py-2 overflow-x-hidden overflow-y-auto p-2", className)}
      {...props}
    />
  );
}

/** Shown when nothing matches. Say what was searched and what to try instead. */
function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("flex min-h-56 flex-col items-center justify-center gap-1 px-6 text-center text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Shown while async results load. Render it inside CommandList. */
function CommandLoading({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Loading>) {
  return (
    <CommandPrimitive.Loading
      data-slot="command-loading"
      className={cn("flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return <CommandPrimitive.Separator data-slot="command-separator" className={cn("-mx-2 my-1 h-px bg-border", className)} {...props} />;
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex cursor-default items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none select-none",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** Right-aligned keyboard hint on an item, e.g. <CommandShortcut>G then I</CommandShortcut>. */
function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="command-shortcut" className={cn("ml-auto text-xs tracking-wide text-muted-foreground", className)} {...props} />;
}

function CommandKbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn("inline-flex h-5 min-w-5 items-center justify-center rounded-sm border bg-muted px-1 font-mono text-[10px] font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Hint bar at the bottom: navigate, select, close. */
function CommandFooter({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      className={cn("flex items-center gap-4 border-t bg-muted/40 px-4 py-2 text-xs text-muted-foreground", className)}
      {...props}
    >
      {children}
    </div>
  );
}

/** Calls onToggle on Cmd+K (macOS) or Ctrl+K. Ignores the key while IME composition is active. */
function useCommandHotkey(onToggle: () => void, key = "k") {
  const ref = React.useRef(onToggle);
  ref.current = onToggle;
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === key && (e.metaKey || e.ctrlKey) && !e.isComposing) {
        e.preventDefault();
        ref.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [key]);
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandKbd,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
  useCommandHotkey,
};
