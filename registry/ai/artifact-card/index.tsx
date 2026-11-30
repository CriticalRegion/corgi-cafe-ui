// Adapted from Vercel AI Elements `artifact.tsx` (Apache-2.0, Copyright 2023 Vercel, Inc.).
// Kept: a bordered artifact with header (title, description), icon actions and a content area.
// Changed: a compact in-thread card shape with a kind icon, meta line and version tag, a
// clickable preview well (the whole card opens the artifact), generating and error states,
// tooltip-free labelled actions, and a FileChip for attachments in messages.
import * as React from "react";
import {
  AlertTriangleIcon,
  BarChart3Icon,
  CodeIcon,
  DownloadIcon,
  FileTextIcon,
  ImageIcon,
  LoaderCircleIcon,
  PresentationIcon,
  RotateCcwIcon,
  SheetIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/actions/button";

type ArtifactKind = "document" | "code" | "spreadsheet" | "chart" | "image" | "slides";

const ICONS: Record<ArtifactKind, React.ComponentType<{ className?: string }>> = {
  document: FileTextIcon,
  code: CodeIcon,
  spreadsheet: SheetIcon,
  chart: BarChart3Icon,
  image: ImageIcon,
  slides: PresentationIcon,
};

type ArtifactCardProps = Omit<React.ComponentProps<"article">, "title"> & {
  kind: ArtifactKind;
  title: React.ReactNode;
  /** e.g. "Document · 4 pages" or "TypeScript · 182 lines". */
  meta?: React.ReactNode;
  /** e.g. "v3". */
  version?: string;
  status?: "ready" | "generating" | "error";
  /** Error message when status is "error". */
  error?: React.ReactNode;
  /** Preview content (a few lines, a mini chart, a thumbnail). Omit for a compact row. */
  preview?: React.ReactNode;
  onOpen?: () => void;
  onDownload?: () => void;
  onRetry?: () => void;
  /** More actions on the right (Copy, Share). */
  actions?: React.ReactNode;
};

function ArtifactCard({
  kind,
  title,
  meta,
  version,
  status = "ready",
  error,
  preview,
  onOpen,
  onDownload,
  onRetry,
  actions,
  className,
  ...props
}: ArtifactCardProps) {
  const Icon = ICONS[kind];
  const titleId = React.useId();
  const ready = status === "ready";
  return (
    <article
      data-slot="artifact-card"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "generating" || undefined}
      className={cn(
        "group/artifact relative w-full max-w-md overflow-hidden rounded-xl border bg-card text-card-foreground shadow-raised transition-colors",
        status === "error" ? "border-destructive/30" : "border-border",
        ready && onOpen && "hover:border-input",
        className,
      )}
      {...props}
    >
      {preview !== undefined && (
        <div
          aria-hidden="true"
          className={cn(
            "relative h-36 overflow-hidden border-b border-border bg-muted/40 px-5 pt-4",
            "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-10 after:bg-linear-to-t after:from-card/90 after:to-transparent",
          )}
        >
          {status === "generating" ? (
            <div className="space-y-2.5 pt-1">
              {[92, 78, 85, 60, 70].map((w, i) => (
                <div key={i} className="h-2.5 animate-pulse-soft rounded-full bg-border motion-reduce:animate-none" style={{ width: `${w}%` }} />
              ))}
            </div>
          ) : (
            <div className={cn("origin-top-left", status === "error" && "opacity-40 grayscale")}>{preview}</div>
          )}
        </div>
      )}
      <div className="flex items-center gap-3 p-3">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            status === "error" ? "bg-destructive-soft text-destructive" : "bg-accent text-accent-foreground",
          )}
        >
          {status === "generating" ? (
            <LoaderCircleIcon aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
          ) : status === "error" ? (
            <AlertTriangleIcon aria-hidden="true" className="size-4" />
          ) : (
            <Icon className="size-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className="flex items-center gap-2 text-sm font-medium">
            {ready && onOpen ? (
              <button type="button" onClick={onOpen} className="min-w-0 truncate text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-ring">
                {title}
              </button>
            ) : (
              <span className="min-w-0 truncate">{title}</span>
            )}
            {version && (
              <span className="shrink-0 rounded-sm border border-border px-1 font-mono text-[0.625rem] text-muted-foreground">{version}</span>
            )}
          </h3>
          <p className={cn("truncate text-xs", status === "error" ? "text-destructive" : "text-muted-foreground")}>
            {status === "generating" ? "Generating…" : status === "error" ? (error ?? "Couldn't finish this file.") : meta}
          </p>
        </div>
        <div className="relative z-10 flex shrink-0 items-center gap-0.5">
          {status === "error" && onRetry && (
            <Button size="xs" variant="outline" onClick={onRetry}>
              <RotateCcwIcon />
              Retry
            </Button>
          )}
          {ready && actions}
          {ready && onDownload && (
            <Button size="icon-sm" variant="ghost" aria-label="Download" onClick={onDownload} className="text-muted-foreground hover:text-foreground">
              <DownloadIcon />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

type FileChipProps = React.ComponentProps<"a"> & {
  kind?: ArtifactKind;
  name: string;
  /** e.g. "PDF · 412 KB". */
  meta?: string;
};

/** Small attachment chip for files inside a message. */
function FileChip({ kind = "document", name, meta, className, ...props }: FileChipProps) {
  const Icon = ICONS[kind];
  return (
    <a
      className={cn(
        "inline-flex max-w-64 items-center gap-2.5 rounded-lg border border-border bg-card py-1.5 pr-3 pl-1.5 text-left transition-colors hover:border-input hover:bg-accent/40",
        className,
      )}
      {...props}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium text-foreground">{name}</span>
        {meta && <span className="block text-[0.6875rem] text-muted-foreground">{meta}</span>}
      </span>
    </a>
  );
}

export { ArtifactCard, FileChip, type ArtifactCardProps, type ArtifactKind, type FileChipProps };
