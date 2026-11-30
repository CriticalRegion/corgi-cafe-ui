// Upload / job progress list: original work for this registry (Hack Design), on Radix Progress.
// Several files or jobs at once, each with its own honest state (queued, uploading, processing, done,
// failed), per-row cancel / retry / remove, and one summary line that is announced politely.
import * as React from "react";
import { CircleCheckIcon, FileIcon, OctagonXIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { Spinner } from "@/registry/feedback/progress-status";

type UploadStatus = "queued" | "uploading" | "processing" | "done" | "error";

interface UploadItem {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  status: UploadStatus;
  /** 0 to 100 while uploading. */
  progress?: number;
  /** Shown when status is "error". */
  error?: string;
  /** Optional speed text while uploading, e.g. "2.4 MB/s". */
  speed?: string;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(1)} GB`;
}

function meta(item: UploadItem): string {
  switch (item.status) {
    case "queued":
      return `${formatBytes(item.size)}, waiting`;
    case "uploading": {
      const sent = (item.size * (item.progress ?? 0)) / 100;
      return `${formatBytes(sent)} of ${formatBytes(item.size)}${item.speed ? `, ${item.speed}` : ""}`;
    }
    case "processing":
      return `${formatBytes(item.size)}, scanning and indexing`;
    case "done":
      return `${formatBytes(item.size)}, uploaded`;
    case "error":
      return item.error ?? "Upload failed";
  }
}

type UploadListProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: UploadItem[];
  onCancel?: (id: string) => void;
  onRetry?: (id: string) => void;
  onRemove?: (id: string) => void;
  title?: string;
};

function UploadProgressList({ items, onCancel, onRetry, onRemove, title = "Uploads", className, ...props }: UploadListProps) {
  const done = items.filter((i) => i.status === "done").length;
  const failed = items.filter((i) => i.status === "error").length;
  const active = items.filter((i) => i.status === "uploading" || i.status === "processing" || i.status === "queued").length;
  const summary = active
    ? `${done} of ${items.length} uploaded${failed ? `, ${failed} failed` : ""}`
    : failed
      ? `${done} uploaded, ${failed} failed`
      : `All ${items.length} uploaded`;

  return (
    <div data-slot="upload-progress-list" className={cn("w-full overflow-hidden rounded-lg border bg-card text-sm", className)} {...props}>
      <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <h3 className="font-medium">{title}</h3>
        {/* Only the summary is live: it changes per file, not per percent. */}
        <p role="status" className="text-xs text-muted-foreground tabular-nums">
          {summary}
        </p>
      </div>
      <ul className="divide-y divide-border">
        {items.map((item) => {
          const determinate = item.status === "uploading";
          const value = item.status === "done" ? 100 : determinate ? (item.progress ?? 0) : null;
          return (
            <li key={item.id} className="flex items-start gap-3 px-4 py-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground" aria-hidden>
                {item.status === "done" ? (
                  <CircleCheckIcon className="size-4 text-success" />
                ) : item.status === "error" ? (
                  <OctagonXIcon className="size-4 text-destructive" />
                ) : item.status === "processing" ? (
                  <Spinner />
                ) : (
                  <FileIcon className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.name}</p>
                <p className={cn("truncate text-xs tabular-nums", item.status === "error" ? "text-destructive" : "text-muted-foreground")}>{meta(item)}</p>
                {(item.status === "uploading" || item.status === "processing" || item.status === "queued") && (
                  <ProgressPrimitive.Root
                    value={item.status === "queued" ? 0 : value}
                    aria-label={`${item.name}: ${item.status}`}
                    aria-valuetext={determinate ? `${Math.round(value ?? 0)}% uploaded` : item.status === "queued" ? "Waiting to upload" : "Processing"}
                    className="relative mt-2 h-1 w-full overflow-hidden rounded-full bg-muted"
                  >
                    {determinate ? (
                      <div className="h-full rounded-full bg-primary transition-[width] duration-200 ease-standard motion-reduce:transition-none" style={{ width: `${value}%` }} />
                    ) : item.status === "processing" ? (
                      <div className="h-full w-full rounded-full bg-primary opacity-40 motion-safe:animate-pulse-soft" />
                    ) : null}
                  </ProgressPrimitive.Root>
                )}
              </div>
              <div className="flex w-[3.75rem] shrink-0 items-center justify-end gap-1">
                {item.status === "error" && onRetry && (
                  <IconAction label={`Retry ${item.name}`} onClick={() => onRetry(item.id)}>
                    <RotateCcwIcon />
                  </IconAction>
                )}
                {(item.status === "queued" || item.status === "uploading") && onCancel && (
                  <IconAction label={`Cancel ${item.name}`} onClick={() => onCancel(item.id)}>
                    <XIcon />
                  </IconAction>
                )}
                {(item.status === "done" || item.status === "error") && onRemove && (
                  <IconAction label={`Remove ${item.name} from list`} onClick={() => onRemove(item.id)}>
                    <XIcon />
                  </IconAction>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function IconAction({ label, children, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors duration-150 ease-standard hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-4"
      {...props}
    >
      {children}
    </button>
  );
}

export { UploadProgressList, formatBytes };
export type { UploadItem, UploadStatus };
