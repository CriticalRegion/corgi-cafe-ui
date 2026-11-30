// Text field, textarea and the shared Field parts — adapted from coss ui (MIT, https://github.com/cosscom/ui,
// apps/ui/registry/default/ui/{field,input,textarea}.tsx), built on Base UI's Field so label, hint and error are
// wired to the control by id/aria-describedby. Changes: Hack Design tokens only, one shared control recipe,
// an error that also sets aria-invalid + a live region, a character counter with a screen-reader summary,
// `optional`/`required` marks, and a JS autosizing textarea (min/max rows) that works without field-sizing.
import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "@/lib/utils";

/** The one control recipe every form entry shares: a 3:1 `border-input` boundary, a ring-token focus outline. */
export const controlClasses = [
  "w-full min-w-0 rounded-md border border-input bg-background text-sm text-foreground shadow-raised",
  "transition-[border-color,box-shadow,background-color] duration-150 ease-standard",
  "placeholder:text-muted-foreground hover:border-foreground/40",
  "focus-visible:border-ring focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:border-input",
  "aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive aria-invalid:hover:border-destructive",
  "[&:is(input,textarea):read-only]:bg-muted",
].join(" ");

/** Label text style, for primitives that bring their own label part (Select.Label, Slider, Fieldset legend). */
export const labelClasses = "inline-flex items-center gap-1.5 text-sm font-medium leading-5 text-foreground data-[disabled]:opacity-50";

function Field({ className, ...props }: React.ComponentProps<typeof FieldPrimitive.Root>) {
  return (
    <FieldPrimitive.Root
      data-slot="field"
      className={cn("flex w-full flex-col items-start gap-1.5", className)}
      {...props}
    />
  );
}

type FieldLabelProps = React.ComponentProps<typeof FieldPrimitive.Label> & {
  /** Appends a muted "Optional" mark. */
  optional?: boolean;
  /** Appends a destructive asterisk (hidden from screen readers: use `required` on the control). */
  required?: boolean;
};

function FieldLabel({ className, optional, required, children, ...props }: FieldLabelProps) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn(labelClasses, className)}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      )}
      {optional && <span className="text-xs font-normal text-muted-foreground">Optional</span>}
    </FieldPrimitive.Label>
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<typeof FieldPrimitive.Description>) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn("text-xs leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Pass `children` plus `match` (or render it inside a Field with `invalid`) to show a message. */
function FieldError({ className, ...props }: React.ComponentProps<typeof FieldPrimitive.Error>) {
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      className={cn("text-xs leading-5 font-medium text-destructive", className)}
      {...props}
    />
  );
}

type InputProps = React.ComponentProps<typeof InputPrimitive>;

function Input({ className, ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(controlClasses, "h-9 px-3 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium", className)}
      {...props}
    />
  );
}

type TextareaProps = Omit<React.ComponentProps<"textarea">, "rows"> & {
  /** Grow with the content between minRows and maxRows. Default true. */
  autosize?: boolean;
  minRows?: number;
  maxRows?: number;
};

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as React.RefObject<T | null>).current = value;
}

function Textarea({
  className,
  autosize = true,
  minRows = 3,
  maxRows = 10,
  ref,
  value,
  defaultValue,
  onChange,
  ...props
}: TextareaProps) {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null);

  const resize = React.useCallback(() => {
    const el = innerRef.current;
    if (!el || !autosize) return;
    const style = getComputedStyle(el);
    const line = Number.parseFloat(style.lineHeight) || 20;
    const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom);
    const border = el.offsetHeight - el.clientHeight;
    el.style.height = "auto";
    const wanted = el.scrollHeight + border;
    const max = line * maxRows + padding + border;
    const min = line * minRows + padding + border;
    el.style.height = `${Math.min(Math.max(wanted, min), max)}px`;
    el.style.overflowY = wanted > max ? "auto" : "hidden";
  }, [autosize, minRows, maxRows]);

  // Re-measure after every render (controlled value changes) and when the width reflows.
  React.useLayoutEffect(resize);
  React.useEffect(() => {
    const el = innerRef.current;
    if (!el || !autosize || typeof ResizeObserver === "undefined") return;
    let width = el.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth !== width) {
        width = el.offsetWidth;
        resize();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [autosize, resize]);

  return (
    <FieldPrimitive.Control
      value={value as string | undefined}
      defaultValue={defaultValue as string | undefined}
      render={(controlProps) => {
        const { ref: controlRef, onChange: controlOnChange, ...rest } = controlProps as React.ComponentProps<"textarea">;
        return (
          <textarea
            data-slot="textarea"
            {...rest}
            {...props}
            rows={minRows}
            ref={(node) => {
              innerRef.current = node;
              assignRef(controlRef, node);
              assignRef(ref, node);
            }}
            className={cn(controlClasses, "block px-3 py-2 leading-5", autosize ? "resize-none" : "resize-y", className)}
            onChange={(event) => {
              controlOnChange?.(event);
              onChange?.(event);
              resize();
            }}
          />
        );
      }}
    />
  );
}

type CharacterCountProps = {
  count: number;
  max: number;
  className?: string;
};

/** "42/280", turning warning at 90% and destructive over the limit. A polite summary is announced only at those thresholds. */
function CharacterCount({ count, max, className }: CharacterCountProps) {
  const over = count > max;
  const near = !over && count >= max * 0.9;
  const status = over
    ? `${count - max} characters over the limit`
    : near
      ? `${max - count} characters left`
      : "";
  return (
    <>
      <span
        aria-hidden="true"
        data-slot="character-count"
        className={cn(
          "text-xs tabular-nums text-muted-foreground transition-colors duration-150",
          near && "text-warning",
          over && "font-medium text-destructive",
          className,
        )}
      >
        {count}/{max}
      </span>
      <span role="status" className="sr-only">
        {status}
      </span>
    </>
  );
}

type TextFieldBase = {
  label: React.ReactNode;
  /** Helper text under the control. Replaced by `error` while there is one. */
  hint?: React.ReactNode;
  /** An error message. Sets aria-invalid on the control and announces the message. */
  error?: React.ReactNode;
  optional?: boolean;
  /** Show a live character count (needs `maxLength`). */
  showCount?: boolean;
  className?: string;
  /** Class for the control itself. */
  controlClassName?: string;
};

type TextFieldProps = TextFieldBase &
  (
    | ({ multiline?: false } & Omit<InputProps, "className" | "children">)
    | ({ multiline: true } & Omit<TextareaProps, "className" | "children">)
  );

/** Label + control + hint/error + optional counter, all associated by Base UI. Use `multiline` for a Textarea. */
function TextField(props: TextFieldProps) {
  const {
    label,
    hint,
    error,
    optional,
    showCount,
    className,
    controlClassName,
    multiline,
    maxLength,
    ...controlProps
  } = props as TextFieldBase & { multiline?: boolean; maxLength?: number } & Record<string, unknown>;
  const { value, defaultValue, onChange } = controlProps as {
    value?: string;
    defaultValue?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => void;
  };
  const [inner, setInner] = React.useState(String(defaultValue ?? ""));
  const text = value !== undefined ? String(value) : inner;
  const required = Boolean(controlProps.required);

  const common = {
    ...controlProps,
    maxLength,
    onChange: (event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
      setInner(event.target.value);
      onChange?.(event);
    },
  };

  return (
    <Field className={className} invalid={error ? true : undefined} disabled={controlProps.disabled as boolean | undefined}>
      <FieldLabel optional={optional} required={required}>
        {label}
      </FieldLabel>
      {multiline ? (
        <Textarea className={controlClassName} {...(common as unknown as TextareaProps)} />
      ) : (
        <Input className={controlClassName} {...(common as unknown as InputProps)} />
      )}
      {(hint || error || (showCount && maxLength)) && (
        <div className="flex w-full items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            {error ? (
              <FieldError match>{error}</FieldError>
            ) : hint ? (
              <FieldDescription>{hint}</FieldDescription>
            ) : null}
          </div>
          {showCount && maxLength ? <CharacterCount count={text.length} max={maxLength} className="shrink-0 pt-0.5" /> : null}
        </div>
      )}
    </Field>
  );
}

export {
  CharacterCount,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  TextField,
  Textarea,
  type TextFieldProps,
};
