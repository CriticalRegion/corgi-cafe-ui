// Action menu and split button — adapted from coss ui (MIT, https://github.com/cosscom/ui,
// apps/ui/registry/default/ui/menu.tsx) on Base UI Menu, with the split-button composition from shadcn/ui's Button
// Group (MIT, https://github.com/shadcn-ui/ui). Changes: Hack Design tokens, a data-driven `items` API (items,
// separators, group labels, checkbox items), shortcut hints, destructive and disabled items, a `SplitButton`
// whose primary action stays one click away, and popup scale that is removed under reduced motion.
import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { CheckIcon, ChevronDownIcon, EllipsisIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants, type ButtonProps } from "@/registry/actions/button";

type ActionMenuItem =
  | { type: "separator" }
  | { type: "label"; label: React.ReactNode }
  | {
      type?: "item";
      label: React.ReactNode;
      icon?: React.ReactNode;
      /** Display only, e.g. "Cmd D". Wire the real shortcut in your app. */
      shortcut?: string;
      onSelect?: () => void;
      destructive?: boolean;
      disabled?: boolean;
      /** Render as a link (closes the menu and navigates). */
      href?: string;
    }
  | {
      type: "checkbox";
      label: React.ReactNode;
      checked: boolean;
      onCheckedChange: (checked: boolean) => void;
      disabled?: boolean;
    };

const itemClasses = [
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none",
  "data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
].join(" ");

const destructiveClasses =
  "text-destructive data-[highlighted]:bg-destructive-soft data-[highlighted]:text-destructive [&_svg]:text-destructive";

function MenuPopup({
  align = "end",
  sideOffset = 6,
  className,
  children,
  anchor,
}: {
  align?: "start" | "center" | "end";
  sideOffset?: number;
  className?: string;
  children: React.ReactNode;
  anchor?: React.ComponentProps<typeof MenuPrimitive.Positioner>["anchor"];
}) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner align={align} sideOffset={sideOffset} anchor={anchor} className="z-50 outline-none">
        <MenuPrimitive.Popup
          className={cn(
            "min-w-48 origin-(--transform-origin) rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-overlay outline-none",
            "transition-[scale,opacity] duration-150 ease-standard motion-reduce:transition-none",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100",
            className,
          )}
        >
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function renderItems(items: ActionMenuItem[]) {
  return items.map((item, index) => {
    if (item.type === "separator") return <MenuPrimitive.Separator key={index} className="mx-1 my-1 h-px bg-border" />;
    if (item.type === "label")
      return (
        <div key={index} className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
          {item.label}
        </div>
      );
    if (item.type === "checkbox")
      return (
        <MenuPrimitive.CheckboxItem
          key={index}
          checked={item.checked}
          onCheckedChange={item.onCheckedChange}
          disabled={item.disabled}
          className={cn(itemClasses, "pl-8")}
        >
          <span className="absolute left-2 flex size-4 items-center justify-center">
            <MenuPrimitive.CheckboxItemIndicator>
              <CheckIcon aria-hidden="true" />
            </MenuPrimitive.CheckboxItemIndicator>
          </span>
          {item.label}
        </MenuPrimitive.CheckboxItem>
      );
    const content = (
      <>
        {item.icon}
        <span className="flex-1 truncate">{item.label}</span>
        {item.shortcut && <kbd className="ml-4 font-sans text-xs text-muted-foreground">{item.shortcut}</kbd>}
      </>
    );
    return item.href ? (
      <MenuPrimitive.LinkItem key={index} href={item.href} className={cn(itemClasses, item.destructive && destructiveClasses)}>
        {content}
      </MenuPrimitive.LinkItem>
    ) : (
      <MenuPrimitive.Item
        key={index}
        disabled={item.disabled}
        onClick={item.onSelect}
        className={cn(itemClasses, item.destructive && destructiveClasses)}
      >
        {content}
      </MenuPrimitive.Item>
    );
  });
}

type ActionMenuProps = {
  items: ActionMenuItem[];
  /** The trigger element. Defaults to an icon button with an ellipsis; pass your own Button. Must accept a ref. */
  trigger?: React.ReactElement;
  /** Accessible name for the default icon trigger. */
  label?: string;
  align?: "start" | "center" | "end";
};

/** A menu of actions. Arrow keys move, type-ahead jumps, Enter/Space activates, Escape closes and returns focus. */
function ActionMenu({ items, trigger, label = "More actions", align = "end" }: ActionMenuProps) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger
        aria-label={trigger ? undefined : label}
        render={
          trigger ?? (
            <Button variant="outline" size="icon" aria-label={label}>
              <EllipsisIcon />
            </Button>
          )
        }
      />
      <MenuPopup align={align}>{renderItems(items)}</MenuPopup>
    </MenuPrimitive.Root>
  );
}

type SplitButtonProps = {
  /** The primary action. */
  children: React.ReactNode;
  onClick?: () => void;
  items: ActionMenuItem[];
  variant?: ButtonProps["variant"];
  size?: "sm" | "default" | "lg";
  loading?: boolean;
  disabled?: boolean;
  /** Accessible name for the chevron button. Default "More options". */
  menuLabel?: string;
  className?: string;
};

const dividers: Partial<Record<NonNullable<ButtonProps["variant"]>, string>> = {
  default: "border-l border-primary-foreground/30",
  destructive: "border-l border-destructive-foreground/30",
  secondary: "border-l border-border",
  outline: "border-l border-input",
};

/** The main action is one click; related alternatives sit behind the chevron. The pair is one visual unit. */
function SplitButton({
  children,
  onClick,
  items,
  variant = "default",
  size = "default",
  loading,
  disabled,
  menuLabel = "More options",
  className,
}: SplitButtonProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const iconSize = size === "sm" ? "w-8 px-0" : size === "lg" ? "w-10 px-0" : "w-9 px-0";
  return (
    <div ref={rootRef} data-slot="split-button" className={cn("inline-flex items-stretch", className)}>
      <Button
        variant={variant}
        size={size}
        loading={loading}
        disabled={disabled}
        onClick={onClick}
        className="rounded-r-none focus-visible:outline-solid"
      >
        {children}
      </Button>
      <MenuPrimitive.Root>
        <MenuPrimitive.Trigger
          disabled={disabled || loading}
          aria-label={menuLabel}
          className={cn(
            buttonVariants({ variant, size }),
            iconSize,
            "rounded-l-none focus-visible:outline-solid data-[popup-open]:brightness-95",
            variant && dividers[variant],
          )}
        >
          <ChevronDownIcon aria-hidden="true" />
        </MenuPrimitive.Trigger>
        <MenuPopup align="end" anchor={rootRef}>
          {renderItems(items)}
        </MenuPopup>
      </MenuPrimitive.Root>
    </div>
  );
}

export { ActionMenu, SplitButton, type ActionMenuItem, type ActionMenuProps, type SplitButtonProps };
