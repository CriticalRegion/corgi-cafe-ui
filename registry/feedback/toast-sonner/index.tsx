// Toast: adapted from shadcn/ui's Sonner wrapper (MIT, https://github.com/shadcn-ui/ui,
// apps/v4/registry/new-york-v4/ui/sonner.tsx) around Sonner (MIT, https://github.com/emilkowalski/sonner).
// Changes: no next-themes (reads the .dark class on <html> instead), every colour comes from our
// tokens, token-styled action/cancel/close buttons, token icons with a reduced-motion-safe spinner.
import { useEffect, useState } from "react";
import { CircleCheckIcon, InfoIcon, LoaderCircleIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";
import { cn } from "@/lib/utils";

/** Follows the `.dark` class that themes put on <html>, so Sonner's own greys flip with the app. */
function useDocumentMode(): "light" | "dark" {
  const read = () =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light";
  const [mode, setMode] = useState<"light" | "dark">(read);
  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => setMode(read()));
    observer.observe(el, { attributes: true, attributeFilter: ["class"] });
    setMode(read());
    return () => observer.disconnect();
  }, []);
  return mode;
}

/**
 * Mount once near the root. Sonner renders an `aria-live="polite"` region: toasts are announced
 * without moving focus. Press Alt+T to jump into the stack from the keyboard.
 */
function Toaster({ className, toastOptions, style, ...props }: ToasterProps) {
  const mode = useDocumentMode();
  return (
    <Sonner
      theme={mode}
      className={cn("toaster group", className)}
      icons={{
        success: <CircleCheckIcon className="size-4 text-success" aria-hidden />,
        info: <InfoIcon className="size-4 text-info" aria-hidden />,
        warning: <TriangleAlertIcon className="size-4 text-warning" aria-hidden />,
        error: <OctagonXIcon className="size-4 text-destructive" aria-hidden />,
        loading: <LoaderCircleIcon className="size-4 animate-spin text-muted-foreground motion-reduce:animate-none" aria-hidden />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-lg)",
          ...style,
        } as React.CSSProperties
      }
      toastOptions={{
        ...toastOptions,
        classNames: {
          // Sonner injects unlayered CSS, so Tailwind utilities need `!` to win.
          toast: "font-sans! shadow-overlay! gap-3!",
          title: "font-medium!",
          description: "text-muted-foreground!",
          actionButton: "bg-primary! text-primary-foreground! rounded-md! font-medium! h-7! px-2.5!",
          cancelButton: "bg-secondary! text-secondary-foreground! rounded-md! font-medium! h-7! px-2.5!",
          closeButton: "bg-popover! text-foreground! border-border!",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}

export { Toaster, toast };
export type { ToasterProps };
