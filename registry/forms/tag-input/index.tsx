// Tag input — original Hack Design component. Behaviour follows the WAI-ARIA authoring practices for chip/token
// inputs and the interaction model of Origin UI's tag input (MIT, https://github.com/cosscom/ui): type and press
// Enter or comma to add, paste a list to add many, Backspace removes the last tag, ArrowLeft from the start of
// the field moves into the tags and arrows/Delete manage them. Every add, duplicate, invalid value and removal
// is spoken through a polite live region.
import * as React from "react";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClasses, Field, FieldDescription, FieldError, labelClasses } from "@/registry/forms/text-field";

type TagInputProps = {
  label: React.ReactNode;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  hint?: React.ReactNode;
  /** An error for the whole field (e.g. "Add at least one recipient"). */
  error?: React.ReactNode;
  optional?: boolean;
  required?: boolean;
  disabled?: boolean;
  /** Return an error message to reject a value (it is not added), or null if it is fine. */
  validate?: (tag: string, current: string[]) => string | null;
  /** Characters that commit the current text besides Enter. Default [","]. */
  delimiters?: string[];
  maxTags?: number;
  /** Optional suggestions shown as quick-add buttons below the field. */
  suggestions?: string[];
  /** Used in screen reader announcements, e.g. "recipient". Default "tag". */
  noun?: string;
  name?: string;
  className?: string;
};

/** A label, chips and a text input in one bordered control, with hint/error underneath. */
function TagInput({
  label,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  hint,
  error,
  optional,
  required,
  disabled,
  validate,
  delimiters = [","],
  maxTags,
  suggestions,
  noun = "tag",
  name,
  className,
}: TagInputProps) {
  const id = React.useId();
  const messageId = `${id}-message`;
  const [inner, setInner] = React.useState<string[]>(defaultValue ?? []);
  const tags = value ?? inner;
  const [text, setText] = React.useState("");
  const [problem, setProblem] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const removeRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const full = maxTags !== undefined && tags.length >= maxTags;

  const commit = (next: string[]) => {
    setInner(next);
    onValueChange?.(next);
  };

  const add = (raw: string[]) => {
    let current = tags;
    const messages: string[] = [];
    const added: string[] = [];
    for (const item of raw.map((entry) => entry.trim()).filter(Boolean)) {
      if (maxTags !== undefined && current.length >= maxTags) {
        messages.push(`Limit of ${maxTags} ${noun}s reached.`);
        break;
      }
      if (current.some((tag) => tag.toLowerCase() === item.toLowerCase())) {
        messages.push(`${item} is already added.`);
        continue;
      }
      const invalid = validate?.(item, current);
      if (invalid) {
        messages.push(invalid);
        continue;
      }
      current = [...current, item];
      added.push(item);
    }
    if (added.length) commit(current);
    setProblem(messages[0] ?? null);
    setAnnouncement(
      [added.length ? `Added ${added.join(", ")}.` : "", ...messages].filter(Boolean).join(" ") || "",
    );
    return { added: added.length, rejected: messages.length };
  };

  const remove = (index: number) => {
    const tag = tags[index];
    commit(tags.filter((_, i) => i !== index));
    setProblem(null);
    setAnnouncement(`Removed ${tag}.`);
  };

  const focusChip = (index: number) => {
    if (index < 0) return;
    if (index >= tags.length) inputRef.current?.focus();
    else removeRefs.current[index]?.focus();
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || delimiters.includes(event.key)) {
      if (text.trim()) {
        event.preventDefault();
        const result = add([text]);
        if (result.added) setText("");
      } else if (event.key === "Enter") {
        // Let an empty Enter submit the surrounding form as usual.
      } else {
        event.preventDefault();
      }
    } else if (event.key === "Backspace" && !text && tags.length) {
      event.preventDefault();
      remove(tags.length - 1);
    } else if (event.key === "ArrowLeft" && !text && event.currentTarget.selectionStart === 0 && tags.length) {
      event.preventDefault();
      focusChip(tags.length - 1);
    }
  };

  const onChipKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusChip(Math.max(index - 1, 0));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusChip(index + 1);
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      remove(index);
      const remaining = tags.length - 1;
      const target = event.key === "Backspace" ? index - 1 : index;
      window.setTimeout(() => {
        if (target >= 0 && target < remaining) removeRefs.current[target]?.focus();
        else inputRef.current?.focus();
      }, 0);
    }
  };

  const shownError = error ?? problem;
  const available = suggestions?.filter((item) => !tags.some((tag) => tag.toLowerCase() === item.toLowerCase()));

  return (
    <Field invalid={shownError ? true : undefined} disabled={disabled} className={className}>
      <label htmlFor={id} className={labelClasses}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
        {optional && <span className="text-xs font-normal text-muted-foreground">Optional</span>}
      </label>
      <div
        data-slot="tag-input"
        data-invalid={shownError ? "" : undefined}
        onClick={() => inputRef.current?.focus()}
        className={cn(
          controlClasses,
          "flex min-h-9 cursor-text flex-wrap items-center gap-1.5 px-1.5 py-1",
          "focus-within:border-ring focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring",
          "data-[invalid]:border-destructive",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        {tags.map((tag, index) => {
          const bad = Boolean(validate?.(tag, tags.filter((_, i) => i !== index)));
          return (
            <span
              key={tag}
              data-invalid={bad ? "" : undefined}
              className={cn(
                "inline-flex h-6 max-w-full items-center gap-0.5 rounded-sm bg-secondary pl-2 text-xs font-medium text-secondary-foreground",
                "data-[invalid]:bg-destructive-soft data-[invalid]:text-destructive",
              )}
            >
              <span className="truncate">{tag}</span>
              <button
                ref={(node) => {
                  removeRefs.current[index] = node;
                }}
                type="button"
                tabIndex={-1}
                disabled={disabled}
                aria-label={`Remove ${tag}`}
                onKeyDown={(event) => onChipKeyDown(event, index)}
                onClick={(event) => {
                  event.stopPropagation();
                  remove(index);
                  inputRef.current?.focus();
                }}
                className="inline-flex size-5 items-center justify-center rounded-sm opacity-70 outline-none transition-opacity duration-150 hover:opacity-100 focus-visible:bg-primary focus-visible:text-primary-foreground focus-visible:opacity-100"
              >
                <XIcon aria-hidden="true" className="size-3" />
              </button>
            </span>
          );
        })}
        <input
          ref={inputRef}
          id={id}
          value={text}
          disabled={disabled || full}
          placeholder={tags.length ? "" : placeholder}
          aria-describedby={hint || shownError ? messageId : undefined}
          aria-invalid={shownError ? true : undefined}
          aria-required={required}
          enterKeyHint="enter"
          autoComplete="off"
          onChange={(event) => {
            const next = event.target.value;
            const separator = delimiters.find((d) => next.includes(d));
            if (separator && next.length > 1) {
              const result = add(next.split(separator));
              setText(result.rejected ? text : "");
            } else {
              setText(next);
              if (problem) setProblem(null);
            }
          }}
          onPaste={(event) => {
            const pasted = event.clipboardData.getData("text");
            if (/[\n,;\s]/.test(pasted.trim())) {
              event.preventDefault();
              add(pasted.split(/[\n,;\t]+|\s{2,}/));
            }
          }}
          onKeyDown={onInputKeyDown}
          onBlur={() => {
            if (text.trim()) {
              const result = add([text]);
              if (result.added) setText("");
            }
          }}
          className="h-6 min-w-24 flex-1 bg-transparent px-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
        {name && <input type="hidden" name={name} value={tags.join(",")} />}
      </div>
      <div id={messageId} className="flex w-full items-start justify-between gap-3 empty:hidden">
        {shownError ? <FieldError match>{shownError}</FieldError> : hint ? <FieldDescription>{hint}</FieldDescription> : <span />}
        {maxTags !== undefined && (
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {tags.length}/{maxTags}
          </span>
        )}
      </div>
      {available && available.length > 0 && !full && (
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Suggestions">
          <span className="text-xs text-muted-foreground">Suggested</span>
          {available.map((item) => (
            <button
              key={item}
              type="button"
              disabled={disabled}
              onClick={() => {
                add([item]);
                inputRef.current?.focus();
              }}
              className="inline-flex h-6 items-center rounded-sm border border-input px-2 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
            >
              + {item}
            </button>
          ))}
        </div>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </Field>
  );
}

export { TagInput, type TagInputProps };
