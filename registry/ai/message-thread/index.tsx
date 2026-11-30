// Adapted from Vercel AI Elements `message.tsx` and `conversation.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Changes: no AI SDK types (plain "user" | "assistant"), streamdown swapped for the local
// dependency-free <Markdown>, model prose set in font-display, actions gained copy-with-
// confirmation, pressed-state feedback and hover-reveal (always visible on the latest turn),
// an inline error row with retry, and a tokenised scroll-to-latest button.
import * as React from "react";
import { ArrowDownIcon, CheckIcon, CopyIcon, RotateCcwIcon, ThumbsDownIcon, ThumbsUpIcon, TriangleAlertIcon } from "lucide-react";
import { Tooltip } from "radix-ui";
import { StickToBottom, useStickToBottomContext } from "use-stick-to-bottom";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/actions/button";
import { Markdown, type MarkdownProps } from "./markdown";

type Role = "user" | "assistant";

// ---- Conversation (scroll container) -------------------------------------------------------

type ConversationProps = React.ComponentProps<typeof StickToBottom>;

/** Scrolls with new content while the reader is at the bottom; stops following once they scroll up. */
function Conversation({ className, ...props }: ConversationProps) {
  return (
    <StickToBottom
      data-slot="conversation"
      className={cn("relative flex min-h-0 flex-1 flex-col overflow-y-hidden", className)}
      initial="smooth"
      resize="smooth"
      role="log"
      aria-label="Conversation"
      {...props}
    />
  );
}

type ConversationContentProps = React.ComponentProps<typeof StickToBottom.Content>;

function ConversationContent({ className, ...props }: ConversationContentProps) {
  return (
    <StickToBottom.Content
      className={cn("mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-6", className)}
      {...props}
    />
  );
}

type ConversationScrollButtonProps = React.ComponentProps<typeof Button>;

/** Appears only when the reader has scrolled away from the latest message. */
function ConversationScrollButton({ className, ...props }: ConversationScrollButtonProps) {
  const { isAtBottom, scrollToBottom } = useStickToBottomContext();
  if (isAtBottom) return null;
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label="Scroll to latest message"
      onClick={() => scrollToBottom()}
      className={cn("absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-card shadow-overlay", className)}
      {...props}
    >
      <ArrowDownIcon />
    </Button>
  );
}

type ConversationEmptyStateProps = React.ComponentProps<"div"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
};

function ConversationEmptyState({
  className,
  title = "No messages yet",
  description = "Ask a question to start the conversation.",
  icon,
  children,
  ...props
}: ConversationEmptyStateProps) {
  return (
    <div
      className={cn("flex size-full flex-col items-center justify-center gap-3 p-8 text-center", className)}
      {...props}
    >
      {children ?? (
        <>
          {icon && <div className="text-muted-foreground [&_svg]:size-6">{icon}</div>}
          <div className="space-y-1">
            <h3 className="font-display text-lg font-medium text-foreground">{title}</h3>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        </>
      )}
    </div>
  );
}

// ---- Message ---------------------------------------------------------------------------------

type MessageProps = React.ComponentProps<"div"> & { from: Role };

function Message({ className, from, ...props }: MessageProps) {
  return (
    <div
      data-slot="message"
      data-role={from}
      className={cn(
        "group/message flex w-full flex-col gap-2",
        from === "user" ? "items-end" : "items-start",
        className,
      )}
      {...props}
    />
  );
}

type MessageContentProps = React.ComponentProps<"div"> & { from?: Role };

/** User turns sit in a quiet bubble on the right; assistant turns are unboxed prose. */
function MessageContent({ className, from = "assistant", ...props }: MessageContentProps) {
  return (
    <div
      data-slot="message-content"
      className={cn(
        "min-w-0 max-w-full",
        from === "user"
          ? "max-w-[85%] whitespace-pre-wrap rounded-xl rounded-br-sm bg-secondary px-4 py-2.5 text-[0.9375rem] leading-relaxed text-secondary-foreground"
          : "w-full text-foreground",
        className,
      )}
      {...props}
    />
  );
}

type MessageResponseProps = MarkdownProps & {
  /** Shows a caret after the last block and sets aria-busy. */
  streaming?: boolean;
};

/** Assistant markdown in the display (prose) font. */
function MessageResponse({ className, streaming, children, ...props }: MessageResponseProps) {
  return (
    <div aria-busy={streaming || undefined} className="relative">
      <Markdown
        className={cn(
          "font-display text-[1.0625rem] leading-relaxed",
          streaming &&
            "[&>*:last-child]:after:ml-0.5 [&>*:last-child]:after:inline-block [&>*:last-child]:after:h-[1em] [&>*:last-child]:after:w-[0.5ch] [&>*:last-child]:after:translate-y-[0.12em] [&>*:last-child]:after:bg-foreground/70 [&>*:last-child]:after:content-['']",
          className,
        )}
        {...props}
      >
        {children}
      </Markdown>
    </div>
  );
}

// ---- Actions ---------------------------------------------------------------------------------

type MessageActionsProps = React.ComponentProps<"div"> & {
  /** Hide until the message is hovered or focused. Leave false on the latest turn. */
  autohide?: boolean;
};

function MessageActions({ className, autohide = false, ...props }: MessageActionsProps) {
  return (
    <Tooltip.Provider delayDuration={400}>
      <div
        data-slot="message-actions"
        role="toolbar"
        aria-label="Message actions"
        className={cn(
          "-ml-1.5 flex items-center gap-0.5 text-muted-foreground",
          autohide &&
            "opacity-0 transition-opacity duration-150 group-hover/message:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100",
          className,
        )}
        {...props}
      />
    </Tooltip.Provider>
  );
}

type MessageActionProps = React.ComponentProps<typeof Button> & {
  /** Used as the tooltip and the accessible name. */
  label: string;
};

function MessageAction({ label, variant = "ghost", size = "icon-sm", className, children, ...props }: MessageActionProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Button
          type="button"
          variant={variant}
          size={size}
          aria-label={label}
          className={cn("text-muted-foreground hover:text-foreground aria-pressed:text-foreground", className)}
          {...props}
        >
          {children}
        </Button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="bottom"
          sideOffset={4}
          className="z-50 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-overlay"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Copies `text`; the icon turns into a check for two seconds and a polite status is announced. */
function MessageCopyAction({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);
  return (
    <>
      <MessageAction
        label={copied ? "Copied" : label}
        onClick={() => {
          void navigator.clipboard?.writeText(text).catch(() => {});
          setCopied(true);
        }}
      >
        {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
      </MessageAction>
      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </>
  );
}

type Feedback = "up" | "down" | null;

/** Thumbs up/down as two toggle buttons (aria-pressed). Pressing the active one clears it. */
function MessageFeedback({
  value,
  defaultValue = null,
  onValueChange,
}: {
  value?: Feedback;
  defaultValue?: Feedback;
  onValueChange?: (value: Feedback) => void;
}) {
  const [inner, setInner] = React.useState<Feedback>(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (next: Feedback) => {
    const resolved = current === next ? null : next;
    if (value === undefined) setInner(resolved);
    onValueChange?.(resolved);
  };
  return (
    <>
      <MessageAction label="Good response" aria-pressed={current === "up"} onClick={() => set("up")}>
        <ThumbsUpIcon className={cn(current === "up" && "fill-current")} />
      </MessageAction>
      <MessageAction label="Bad response" aria-pressed={current === "down"} onClick={() => set("down")}>
        <ThumbsDownIcon className={cn(current === "down" && "fill-current")} />
      </MessageAction>
    </>
  );
}

function MessageRetryAction({ label = "Regenerate", ...props }: Omit<MessageActionProps, "label"> & { label?: string }) {
  return (
    <MessageAction label={label} {...props}>
      <RotateCcwIcon />
    </MessageAction>
  );
}

type MessageErrorProps = React.ComponentProps<"div"> & {
  onRetry?: () => void;
};

/** A failed or interrupted turn: says what happened and offers the one useful next step. */
function MessageError({ className, children, onRetry, ...props }: MessageErrorProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border border-destructive/25 bg-destructive-soft px-3.5 py-3 text-sm text-foreground",
        className,
      )}
      {...props}
    >
      <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
      <div className="min-w-0 flex-1">{children}</div>
      {onRetry && (
        <Button size="xs" variant="outline" className="bg-card" onClick={onRetry}>
          <RotateCcwIcon />
          Retry
        </Button>
      )}
    </div>
  );
}

export {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
  ConversationEmptyState,
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
  MessageCopyAction,
  MessageFeedback,
  MessageRetryAction,
  MessageError,
  Markdown,
  type Role,
  type Feedback,
  type MessageProps,
  type MessageActionProps,
  type MessageResponseProps,
};
