// AppShell — adapted from the shadcn/ui Sidebar (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/sidebar.tsx). Same model and names (SidebarProvider, Sidebar,
// SidebarMenuButton, SidebarTrigger, SidebarInset, Cmd/Ctrl+B, icon-rail and off-canvas collapse,
// a Sheet on mobile) rewritten more compactly: the sidebar is an in-flow, sticky column rather than a
// fixed layer, so the shell also works inside a card, an iframe or a preview. Changes: this
// registry's Sheet and Tooltip, theme tokens (--sidebar-* fall back to card/accent), a 220ms
// width transition that is disabled under reduced motion, a sticky blurred `AppTopbar`, active
// items marked with aria-current and a primary edge bar, no cookie persistence (pass open and
// onOpenChange to persist it yourself).
import * as React from "react";
import { cva } from "class-variance-authority";
import { PanelLeftIcon } from "lucide-react";
import { Slot } from "radix-ui";
import { Button } from "@/registry/actions/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/registry/overlays/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/overlays/tooltip";
import { cn } from "@/lib/utils";

const SIDEBAR_KEYBOARD_SHORTCUT = "b";

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}

function useIsMobile(breakpoint: number) {
  const query = `(max-width: ${breakpoint - 1}px)`;
  const [mobile, setMobile] = React.useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  React.useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return mobile;
}

type SidebarProviderProps = React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Viewport width below which the sidebar becomes a sheet. Default 768. */
  mobileBreakpoint?: number;
};

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  mobileBreakpoint = 768,
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile(mobileBreakpoint);
  const [openMobile, setOpenMobile] = React.useState(false);
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const open = openProp ?? innerOpen;

  const setOpen = React.useCallback(
    (value: boolean) => {
      if (onOpenChange) onOpenChange(value);
      else setInnerOpen(value);
    },
    [onOpenChange],
  );

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) setOpenMobile((o) => !o);
    else setOpen(!open);
  }, [isMobile, open, setOpen]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === SIDEBAR_KEYBOARD_SHORTCUT && (e.metaKey || e.ctrlKey) && !e.defaultPrevented) {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const value = React.useMemo<SidebarContextProps>(
    () => ({ state: open ? "expanded" : "collapsed", open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar }),
    [open, setOpen, isMobile, openMobile, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={value}>
      <TooltipProvider delayDuration={0}>
        <div
          data-slot="sidebar-wrapper"
          style={{ "--sidebar-width": "16rem", "--sidebar-width-icon": "3.25rem", ...style } as React.CSSProperties}
          className={cn("group/sidebar-wrapper flex min-h-svh w-full bg-background text-foreground", className)}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

type SidebarProps = React.ComponentProps<"aside"> & {
  side?: "left" | "right";
  /** icon: collapses to a rail with tooltips. offcanvas: slides away entirely. none: always open. */
  collapsible?: "icon" | "offcanvas" | "none";
  /** Accessible label for the navigation landmark. */
  label?: string;
};

function Sidebar({ side = "left", collapsible = "icon", label = "Main navigation", className, children, ...props }: SidebarProps) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side={side}
          showCloseButton={false}
          data-sidebar="mobile"
          className="w-72 max-w-[85vw] gap-0 bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{label}</SheetTitle>
            <SheetDescription>Navigate between the sections of the app.</SheetDescription>
          </SheetHeader>
          <div data-collapsible="" className="group/sidebar flex h-full w-full flex-col">
            {children}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  const collapsed = state === "collapsed";
  return (
    <aside
      data-slot="sidebar"
      data-state={state}
      data-side={side}
      data-collapsible={collapsed ? collapsible : ""}
      aria-label={label}
      className={cn(
        "group/sidebar sticky top-0 flex h-svh shrink-0 flex-col overflow-hidden bg-sidebar text-sidebar-foreground",
        "w-(--sidebar-width) transition-[width] duration-200 ease-emphasized motion-reduce:transition-none in-data-reduced-motion:transition-none",
        side === "left" ? "border-r border-sidebar-border" : "order-last border-l border-sidebar-border",
        "data-[collapsible=icon]:w-(--sidebar-width-icon) data-[collapsible=offcanvas]:w-0 data-[collapsible=offcanvas]:border-0",
        className,
      )}
      {...props}
    >
      {/* Fixed inner width so labels do not reflow while the outer width animates. */}
      <div className="flex h-full w-(--sidebar-width) flex-col group-data-[collapsible=icon]/sidebar:w-(--sidebar-width-icon)">
        {children}
      </div>
    </aside>
  );
}

function SidebarTrigger({ className, onClick, ...props }: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, open, openMobile, isMobile } = useSidebar();
  return (
    <Button
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? openMobile : open}
      className={className}
      onClick={(e) => {
        onClick?.(e);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeftIcon />
    </Button>
  );
}

function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return <main data-slot="sidebar-inset" className={cn("relative flex min-w-0 flex-1 flex-col bg-background", className)} {...props} />;
}

/** Sticky top bar for the content column: sidebar trigger, breadcrumb, search, user. */
function AppTopbar({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="app-topbar"
      className={cn(
        "sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur-md sm:px-4",
        className,
      )}
      {...props}
    />
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex flex-col gap-2 p-2", className)} {...props} />;
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("mt-auto flex flex-col gap-2 border-t border-sidebar-border p-2", className)} {...props} />;
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col gap-1 overflow-x-hidden overflow-y-auto p-2 group-data-[collapsible=icon]/sidebar:overflow-hidden", className)}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group" className={cn("relative flex w-full min-w-0 flex-col py-1", className)} {...props} />;
}

function SidebarGroupLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn(
        "flex h-7 shrink-0 items-center px-2 text-xs font-medium tracking-wide text-sidebar-foreground/60 transition-opacity duration-150 group-data-[collapsible=icon]/sidebar:h-0 group-data-[collapsible=icon]/sidebar:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" data-slot="sidebar-separator" className={cn("mx-2 my-1 h-px bg-sidebar-border", className)} {...props} />;
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex w-full min-w-0 flex-col gap-0.5", className)} {...props} />;
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("group/menu-item relative", className)} {...props} />;
}

const menuButtonVariants = cva(
  [
    "peer/menu-button relative flex w-full items-center gap-2.5 overflow-hidden rounded-md px-2.5 text-left text-sm whitespace-nowrap",
    "text-sidebar-foreground transition-[background-color,color,width,padding] duration-150 ease-standard",
    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
    "aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground",
    "data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground",
    "before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-sidebar-primary before:opacity-0 aria-[current=page]:before:opacity-100 data-[active=true]:before:opacity-100",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "[&>span:last-child]:truncate",
    // Icon rail: a centred square with the label hidden.
    "group-data-[collapsible=icon]/sidebar:w-8 group-data-[collapsible=icon]/sidebar:justify-center group-data-[collapsible=icon]/sidebar:px-0 group-data-[collapsible=icon]/sidebar:[&>span:not(:first-child)]:sr-only",
  ].join(" "),
  {
    variants: {
      size: { default: "h-8", lg: "h-12 group-data-[collapsible=icon]/sidebar:size-8 group-data-[collapsible=icon]/sidebar:[&>svg:not(:first-child)]:hidden" },
    },
    defaultVariants: { size: "default" },
  },
);

type SidebarMenuButtonProps = React.ComponentProps<"button"> & {
  asChild?: boolean;
  isActive?: boolean;
  size?: "default" | "lg";
  /** Tooltip text shown when the sidebar is collapsed to the icon rail. Defaults to no tooltip. */
  tooltip?: string;
};

function SidebarMenuButton({ asChild = false, isActive = false, size = "default", tooltip, className, ...props }: SidebarMenuButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  const { isMobile, state } = useSidebar();
  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-active={isActive}
      aria-current={isActive ? "page" : undefined}
      className={cn(menuButtonVariants({ size }), className)}
      {...props}
    />
  );
  if (!tooltip) return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

/** A count on the right of a menu item. Hidden on the icon rail. */
function SidebarMenuBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="sidebar-menu-badge"
      className={cn(
        "pointer-events-none absolute top-1/2 right-2 flex h-5 min-w-5 -translate-y-1/2 items-center justify-center rounded-sm bg-sidebar-primary/10 px-1 text-xs font-medium text-sidebar-primary tabular-nums select-none group-data-[collapsible=icon]/sidebar:hidden",
        className,
      )}
      {...props}
    />
  );
}

export {
  AppTopbar,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
