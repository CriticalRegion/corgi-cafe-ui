// Notification inbox popover: original work for this registry (Hack Design), on Radix Popover.
// A bell with an unread count that opens a short, scannable inbox: All / Unread, mark one or all
// read, empty state. New arrivals are announced politely and never open the popover or move focus.
import * as React from "react";
import { BellIcon, CheckCheckIcon, CircleCheckIcon, InboxIcon, OctagonXIcon, TriangleAlertIcon, InfoIcon } from "lucide-react";
import { Popover } from "radix-ui";
import { cn } from "@/lib/utils";

type NotificationKind = "info" | "success" | "warning" | "danger";

interface InboxItem {
  id: string;
  title: string;
  body?: string;
  /** Display text, e.g. "2 min ago" or "Yesterday". */
  time: string;
  read: boolean;
  kind?: NotificationKind;
}

const kindIcon = {
  info: <InfoIcon className="text-info" />,
  success: <CircleCheckIcon className="text-success" />,
  warning: <TriangleAlertIcon className="text-warning" />,
  danger: <OctagonXIcon className="text-destructive" />,
} satisfies Record<NotificationKind, React.ReactNode>;

type InboxProps = {
  items: InboxItem[];
  onRead: (id: string) => void;
  onReadAll: () => void;
  /** Called when an item is activated, after it is marked read. */
  onOpenItem?: (item: InboxItem) => void;
  /** Link or button at the bottom, e.g. "View all activity". */
  footer?: React.ReactNode;
  align?: "start" | "center" | "end";
  className?: string;
};

function NotificationInbox({ items, onRead, onReadAll, onOpenItem, footer, align = "end", className }: InboxProps) {
  const [filter, setFilter] = React.useState<"all" | "unread">("all");
  const unread = items.filter((i) => !i.read).length;
  const shown = filter === "unread" ? items.filter((i) => !i.read) : items;

  // Announce arrivals (new ids), not initial render or read-state changes.
  const seen = React.useRef(new Set(items.map((i) => i.id)));
  const [announcement, setAnnouncement] = React.useState("");
  React.useEffect(() => {
    const fresh = items.filter((i) => !seen.current.has(i.id));
    if (fresh.length) {
      setAnnouncement(fresh.length === 1 ? `New notification: ${fresh[0].title}` : `${fresh.length} new notifications`);
      fresh.forEach((i) => seen.current.add(i.id));
    }
  }, [items]);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          className={cn(
            "relative inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-foreground shadow-raised outline-none transition-colors duration-150 ease-standard",
            "hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            className,
          )}
        >
          <BellIcon className="size-4" aria-hidden />
          {unread > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground tabular-nums" aria-hidden>
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>
      <span role="status" className="sr-only">
        {announcement}
      </span>
      <Popover.Portal>
        <Popover.Content
          align={align}
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-overlay outline-none"
        >
          <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5">
            <h2 className="text-sm font-medium">Notifications</h2>
            <button
              type="button"
              onClick={onReadAll}
              disabled={unread === 0}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-primary outline-none transition-colors duration-150 ease-standard hover:bg-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:text-muted-foreground"
            >
              <CheckCheckIcon className="size-3.5" aria-hidden />
              Mark all read
            </button>
          </div>
          <div className="flex gap-1 border-b px-3 py-2" role="group" aria-label="Filter notifications">
            {(["all", "unread"] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "h-7 cursor-pointer rounded-md px-2.5 text-xs font-medium capitalize outline-none transition-colors duration-150 ease-standard focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring",
                  filter === f ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {f}
                {f === "unread" && unread > 0 && <span className="ml-1.5 tabular-nums">{unread}</span>}
              </button>
            ))}
          </div>
          {shown.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <InboxIcon className="size-5 text-muted-foreground" aria-hidden />
              <p className="text-sm font-medium">{filter === "unread" ? "You are all caught up" : "No notifications yet"}</p>
              <p className="text-xs text-muted-foreground">{filter === "unread" ? "Unread items will appear here." : "Payments, approvals and mentions will show up here."}</p>
            </div>
          ) : (
            <ul className="max-h-[22rem] divide-y divide-border overflow-y-auto">
              {shown.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!item.read) onRead(item.id);
                      onOpenItem?.(item);
                    }}
                    className="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left outline-none transition-colors duration-150 ease-standard hover:bg-accent focus-visible:bg-accent focus-visible:outline-solid focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="mt-0.5 shrink-0 [&_svg]:size-4" aria-hidden>
                      {kindIcon[item.kind ?? "info"]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-sm leading-5", item.read ? "text-foreground/80" : "font-medium")}>
                        {!item.read && <span className="sr-only">Unread: </span>}
                        {item.title}
                      </span>
                      {item.body && <span className="mt-0.5 block text-xs leading-4 text-muted-foreground">{item.body}</span>}
                      <span className="mt-1 block text-xs text-muted-foreground">{item.time}</span>
                    </span>
                    {!item.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {footer && <div className="border-t px-4 py-2 text-center text-xs">{footer}</div>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export { NotificationInbox };
export type { InboxItem, NotificationKind };
