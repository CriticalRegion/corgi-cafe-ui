// Adapted from Vercel AI Elements `prompt-input.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Kept: Enter submits (never mid-IME composition), Shift+Enter breaks the line, Backspace in an
// empty box removes the last attachment, pasted files attach, and the submit button becomes Stop
// while generating. Changed: one self-contained component instead of a 1,400-line provider kit,
// no AI SDK types, a Radix dropdown model picker with descriptions, drag-and-drop with a drop
// overlay, a keyboard hint, an inline error row and a disabled state that says why.
import * as React from "react";
import {
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  FileTextIcon,
  ImageIcon,
  LoaderCircleIcon,
  PaperclipIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/actions/button";

type ComposerStatus = "ready" | "submitted" | "streaming" | "error";

interface ComposerAttachment {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  /** MIME type, e.g. "image/png". */
  type: string;
  /** Object URL or remote URL for image thumbnails. */
  url?: string;
  file?: File;
}

interface ComposerModel {
  id: string;
  label: string;
  description?: string;
  /** Short tag such as "Fast" or "New". */
  badge?: string;
}

interface ComposerSubmit {
  text: string;
  attachments: ComposerAttachment[];
  model?: string;
}

type PromptComposerProps = Omit<React.ComponentProps<"form">, "onSubmit" | "onChange"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the trimmed text. The box clears itself unless you control `value`. */
  onSubmit?: (message: ComposerSubmit) => void;
  status?: ComposerStatus;
  /** Shown while submitted or streaming; the submit button becomes Stop. */
  onStop?: () => void;
  models?: ComposerModel[];
  model?: string;
  defaultModel?: string;
  onModelChange?: (id: string) => void;
  /** Allow attachments (button, paste and drop). Default true. */
  allowAttachments?: boolean;
  accept?: string;
  maxFiles?: number;
  defaultAttachments?: ComposerAttachment[];
  onAttachmentsChange?: (attachments: ComposerAttachment[]) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Replaces the keyboard hint when disabled, e.g. "Daily limit reached. Resets at 14:00." */
  disabledReason?: React.ReactNode;
  /** An error from the last send, shown above the box. */
  error?: React.ReactNode;
  /** Extra controls on the left of the footer (web search toggle, tools menu). */
  tools?: React.ReactNode;
  /** Footer hint. Pass null to hide. */
  hint?: React.ReactNode;
  /** Focus the box on mount. */
  autoFocus?: boolean;
};

const formatBytes = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`;

let idCounter = 0;
const toAttachment = (file: File): ComposerAttachment => ({
  id: `file-${Date.now()}-${idCounter++}`,
  name: file.name,
  size: file.size,
  type: file.type,
  url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
  file,
});

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[4px] border border-border bg-muted px-1 py-px font-sans text-[0.6875rem] font-medium text-muted-foreground">
      {children}
    </kbd>
  );
}

function AttachmentChip({ attachment, onRemove, disabled }: { attachment: ComposerAttachment; onRemove: () => void; disabled?: boolean }) {
  const isImage = attachment.type.startsWith("image/");
  return (
    <li className="group/chip relative flex h-12 max-w-56 items-center gap-2.5 rounded-lg border border-border bg-background py-1.5 pr-8 pl-1.5">
      <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
        {isImage && attachment.url ? (
          <img src={attachment.url} alt="" className="size-full object-cover" />
        ) : isImage ? (
          <ImageIcon aria-hidden="true" className="size-4" />
        ) : (
          <FileTextIcon aria-hidden="true" className="size-4" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-foreground">{attachment.name}</span>
        <span className="block text-[0.6875rem] text-muted-foreground tabular-nums">
          {(attachment.name.split(".").pop() ?? "file").toUpperCase()} · {formatBytes(attachment.size)}
        </span>
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        disabled={disabled}
        aria-label={`Remove ${attachment.name}`}
        onClick={onRemove}
        className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      >
        <XIcon />
      </Button>
    </li>
  );
}

function ModelPicker({
  models,
  value,
  onChange,
  disabled,
}: {
  models: ComposerModel[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  const current = models.find((m) => m.id === value) ?? models[0];
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild disabled={disabled}>
        <Button type="button" variant="ghost" size="sm" className="gap-1 px-2 text-muted-foreground hover:text-foreground" aria-label={`Model: ${current?.label}`}>
          <span className="max-w-32 truncate">{current?.label}</span>
          <ChevronDownIcon className="size-3.5 opacity-70" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          side="top"
          sideOffset={6}
          className="z-50 w-64 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-overlay"
        >
          <DropdownMenu.Label className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">Model</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={current?.id} onValueChange={onChange}>
            {models.map((m) => (
              <DropdownMenu.RadioItem
                key={m.id}
                value={m.id}
                className="relative flex cursor-default flex-col gap-0.5 rounded-md py-1.5 pr-8 pl-2 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
              >
                <span className="flex items-center gap-2 font-medium">
                  {m.label}
                  {m.badge && (
                    <span className="rounded-sm bg-info-soft px-1.5 py-px text-[0.6875rem] font-medium text-info">{m.badge}</span>
                  )}
                </span>
                {m.description && <span className="text-xs text-muted-foreground">{m.description}</span>}
                <DropdownMenu.ItemIndicator className="absolute top-2 right-2">
                  <CheckIcon className="size-4 text-primary" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function PromptComposer({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  status = "ready",
  onStop,
  models,
  model: modelProp,
  defaultModel,
  onModelChange,
  allowAttachments = true,
  accept,
  maxFiles = 8,
  defaultAttachments = [],
  onAttachmentsChange,
  placeholder = "Ask anything",
  disabled = false,
  disabledReason,
  error,
  tools,
  hint,
  autoFocus,
  className,
  ...props
}: PromptComposerProps) {
  const [innerValue, setInnerValue] = React.useState(defaultValue);
  const value = valueProp ?? innerValue;
  const setValue = (next: string) => {
    if (valueProp === undefined) setInnerValue(next);
    onValueChange?.(next);
  };
  const [innerModel, setInnerModel] = React.useState(defaultModel ?? models?.[0]?.id ?? "");
  const model = modelProp ?? innerModel;
  const [attachments, setAttachmentsState] = React.useState<ComposerAttachment[]>(defaultAttachments);
  const [dragging, setDragging] = React.useState(false);
  const composing = React.useRef(false);
  const fileInput = React.useRef<HTMLInputElement>(null);
  const textarea = React.useRef<HTMLTextAreaElement>(null);
  const hintId = React.useId();
  const errorId = React.useId();

  const generating = status === "submitted" || status === "streaming";
  const canSend = !disabled && !generating && (value.trim().length > 0 || attachments.length > 0);

  const setAttachments = (next: ComposerAttachment[]) => {
    setAttachmentsState(next);
    onAttachmentsChange?.(next);
  };
  const addFiles = (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => !accept || accept.split(",").some((a) => matchesAccept(f, a.trim())));
    if (!list.length) return;
    setAttachments([...attachments, ...list.map(toAttachment)].slice(0, maxFiles));
  };
  const removeAttachment = (id: string) => {
    const gone = attachments.find((a) => a.id === id);
    if (gone?.file && gone.url) URL.revokeObjectURL(gone.url);
    setAttachments(attachments.filter((a) => a.id !== id));
    textarea.current?.focus();
  };

  const submit = () => {
    if (!canSend) return;
    onSubmit?.({ text: value.trim(), attachments, model: models ? model : undefined });
    if (valueProp === undefined) setInnerValue("");
    setAttachments([]);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      if (composing.current || event.nativeEvent.isComposing) return;
      event.preventDefault();
      submit();
    }
    if (event.key === "Backspace" && event.currentTarget.value === "" && attachments.length) {
      event.preventDefault();
      removeAttachment(attachments[attachments.length - 1].id);
    }
    if (event.key === "Escape" && generating && onStop) {
      event.preventDefault();
      onStop();
    }
  };

  const onPaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!allowAttachments) return;
    const files = Array.from(event.clipboardData?.items ?? [])
      .filter((item) => item.kind === "file")
      .map((item) => item.getAsFile())
      .filter((f): f is File => Boolean(f));
    if (files.length) {
      event.preventDefault();
      addFiles(files);
    }
  };

  const dropProps = allowAttachments && !disabled
    ? {
        onDragOver: (e: React.DragEvent) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setDragging(true);
        },
        onDragLeave: (e: React.DragEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
        },
        onDrop: (e: React.DragEvent) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        },
      }
    : {};

  const defaultHint = (
    <span className="flex items-center gap-1.5">
      <Kbd>Enter</Kbd> to send <span aria-hidden="true">·</span> <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> for a new line
    </span>
  );

  return (
    <form
      data-slot="prompt-composer"
      data-status={status}
      aria-disabled={disabled || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className={cn("w-full", className)}
      {...props}
    >
      {error && (
        <p id={errorId} role="alert" className="mb-2 px-1 text-sm text-destructive">
          {error}
        </p>
      )}
      <div
        {...dropProps}
        className={cn(
          "relative rounded-xl border border-input bg-card shadow-raised transition-[border-color,box-shadow] duration-150",
          "has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-3 has-[textarea:focus-visible]:ring-ring/15",
          error && "border-destructive",
          disabled && "bg-muted/60 shadow-none",
        )}
      >
        {dragging && (
          <div className="pointer-events-none absolute inset-1 z-10 flex items-center justify-center rounded-lg border-2 border-dashed border-ring bg-card/90 text-sm font-medium text-foreground">
            <PaperclipIcon aria-hidden="true" className="mr-2 size-4" />
            Drop files to attach
          </div>
        )}
        {attachments.length > 0 && (
          <ul aria-label="Attachments" className="flex flex-wrap gap-2 px-3 pt-3">
            {attachments.map((a) => (
              <AttachmentChip key={a.id} attachment={a} disabled={disabled} onRemove={() => removeAttachment(a.id)} />
            ))}
          </ul>
        )}
        <label className="sr-only" htmlFor={`${hintId}-input`}>
          Message
        </label>
        <textarea
          ref={textarea}
          id={`${hintId}-input`}
          name="message"
          rows={1}
          value={value}
          autoFocus={autoFocus}
          disabled={disabled}
          placeholder={placeholder}
          aria-describedby={cn(hint !== null && hintId, error && errorId) || undefined}
          aria-invalid={error ? true : undefined}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onCompositionStart={() => (composing.current = true)}
          onCompositionEnd={() => (composing.current = false)}
          className="block max-h-60 min-h-[3.25rem] w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-[0.9375rem] leading-relaxed text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground disabled:cursor-not-allowed focus-visible:outline-none"
        />
        <div className="flex items-center gap-1 p-2 pt-1">
          {allowAttachments && (
            <>
              <input
                ref={fileInput}
                type="file"
                multiple
                accept={accept}
                tabIndex={-1}
                className="sr-only"
                aria-hidden="true"
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={disabled || attachments.length >= maxFiles}
                aria-label="Attach files"
                onClick={() => fileInput.current?.click()}
                className="text-muted-foreground hover:text-foreground"
              >
                <PaperclipIcon />
              </Button>
            </>
          )}
          {models && models.length > 0 && (
            <ModelPicker
              models={models}
              value={model}
              disabled={disabled}
              onChange={(id) => {
                if (modelProp === undefined) setInnerModel(id);
                onModelChange?.(id);
              }}
            />
          )}
          {tools}
          <div className="ml-auto flex items-center gap-3">
            {hint !== null && (
              <span id={hintId} className="hidden text-xs text-muted-foreground sm:inline">
                {disabled && disabledReason ? disabledReason : generating && onStop ? <><Kbd>Esc</Kbd> to stop</> : (hint ?? defaultHint)}
              </span>
            )}
            {generating && onStop ? (
              <Button type="button" size="icon-sm" onClick={onStop} aria-label="Stop generating" className="rounded-full">
                {status === "submitted" ? <LoaderCircleIcon className="animate-spin" /> : <SquareIcon className="size-3 fill-current" />}
              </Button>
            ) : (
              <Button type="submit" size="icon-sm" disabled={!canSend} aria-label="Send message" className="rounded-full">
                <ArrowUpIcon />
              </Button>
            )}
          </div>
        </div>
      </div>
      {disabled && disabledReason && (
        <p className="mt-2 px-1 text-xs text-muted-foreground sm:hidden">{disabledReason}</p>
      )}
    </form>
  );
}

function matchesAccept(file: File, rule: string) {
  if (!rule) return true;
  if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule.toLowerCase());
  if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
  return file.type === rule;
}

export {
  PromptComposer,
  type PromptComposerProps,
  type ComposerAttachment,
  type ComposerModel,
  type ComposerStatus,
  type ComposerSubmit,
};
