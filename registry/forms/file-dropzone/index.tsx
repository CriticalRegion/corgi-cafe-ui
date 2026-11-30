// File dropzone with upload progress — adapted from the react-dropzone usage in Origin UI / coss ui file inputs
// (MIT, https://github.com/cosscom/ui) on react-dropzone (MIT, https://github.com/react-dropzone/react-dropzone).
// Changes: Hack Design tokens, a controlled `files` list with per-file progress / error / retry / remove,
// friendly rejection messages (type, size, count) announced in a live region, a drag-over state that is not
// colour-only, and no upload logic of its own: you own `onFilesAdded` and update each file's `progress`.
import * as React from "react";
import { useDropzone, type Accept, type FileRejection } from "react-dropzone";
import { AlertCircleIcon, CheckCircle2Icon, FileIcon, RotateCcwIcon, UploadCloudIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type UploadStatus = "queued" | "uploading" | "done" | "error";

type UploadFile = {
  id: string;
  name: string;
  size: number;
  status: UploadStatus;
  /** 0 to 100, used while uploading. */
  progress: number;
  error?: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}

function describeRejection({ file, errors }: FileRejection, maxSize?: number, accept?: Accept) {
  const code = errors[0]?.code;
  if (code === "file-too-large") return `${file.name} is ${formatBytes(file.size)}. The limit is ${formatBytes(maxSize ?? 0)}.`;
  if (code === "file-invalid-type") {
    const types = accept ? Object.values(accept).flat().join(", ") : "";
    return `${file.name} is not a supported type${types ? ` (${types})` : ""}.`;
  }
  if (code === "too-many-files") return "Too many files. Remove one before adding another.";
  return `${file.name}: ${errors[0]?.message ?? "could not be added"}.`;
}

type FileDropzoneProps = {
  /** Current files, including their upload state. You update progress; the component only renders it. */
  files: UploadFile[];
  /** Called with accepted File objects. Start your upload here and add matching UploadFile entries. */
  onFilesAdded: (files: File[]) => void;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  accept?: Accept;
  /** Bytes per file. */
  maxSize?: number;
  /** Max files in the list. */
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  /** Visible label for the dropzone, announced with the hint. */
  label: React.ReactNode;
  /** Short instructions inside the zone. */
  hint?: React.ReactNode;
  /** Replaces the default "N of M files" error text for external errors. */
  error?: React.ReactNode;
  className?: string;
};

/**
 * Drag files onto the zone or press Enter/Space to browse. The zone is a focusable button-like region with a
 * label; rejected files are listed as an alert, accepted files appear in a list with progress bars.
 */
function FileDropzone({
  files,
  onFilesAdded,
  onRemove,
  onRetry,
  accept,
  maxSize,
  maxFiles,
  multiple = true,
  disabled,
  label,
  hint,
  error,
  className,
}: FileDropzoneProps) {
  const id = React.useId();
  const [rejections, setRejections] = React.useState<string[]>([]);
  const remaining = maxFiles ? Math.max(maxFiles - files.length, 0) : undefined;

  const { getRootProps, getInputProps, isDragActive, isDragReject, open } = useDropzone({
    accept,
    maxSize,
    multiple,
    disabled: disabled || remaining === 0,
    noClick: true,
    noKeyboard: true,
    onDrop: (accepted, rejected) => {
      const messages = rejected.map((item) => describeRejection(item, maxSize, accept));
      const allowed = remaining === undefined ? accepted : accepted.slice(0, remaining);
      if (remaining !== undefined && accepted.length > remaining) {
        messages.push(`Only ${remaining} more file${remaining === 1 ? "" : "s"} can be added.`);
      }
      setRejections(messages);
      if (allowed.length) onFilesAdded(allowed);
    },
  });

  const full = remaining === 0;
  const message = error ?? (rejections.length ? rejections : null);

  return (
    <div data-slot="file-dropzone" className={cn("flex w-full flex-col gap-3", className)}>
      <div
        {...getRootProps({
          role: "group",
          "aria-labelledby": `${id}-label`,
          className: cn(
            "relative flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-card px-6 py-8 text-center transition-[border-color,background-color] duration-150 ease-standard",
            "data-[drag=true]:border-primary data-[drag=true]:border-solid data-[drag=true]:bg-accent",
            "data-[reject=true]:border-destructive data-[reject=true]:bg-destructive-soft",
            (disabled || full) && "opacity-60",
            message && "border-destructive",
          ),
        })}
        data-drag={isDragActive && !isDragReject ? true : undefined}
        data-reject={isDragReject ? true : undefined}
      >
        <input {...getInputProps({ id, "aria-describedby": `${id}-hint` })} />
        <UploadCloudIcon aria-hidden="true" className={cn("size-8 text-muted-foreground transition-transform duration-150 ease-emphasized motion-reduce:transition-none", isDragActive && "-translate-y-0.5 text-primary")} />
        <p id={`${id}-label`} className="text-sm leading-5 font-medium text-foreground">
          {isDragActive ? (isDragReject ? "These files cannot be added" : "Drop to add") : label}
        </p>
        <p id={`${id}-hint`} className="text-xs leading-5 text-muted-foreground">
          {full ? `Limit of ${maxFiles} file${maxFiles === 1 ? "" : "s"} reached.` : hint}
        </p>
        <button
          type="button"
          onClick={open}
          aria-describedby={`${id}-hint`}
          disabled={disabled || full}
          className="mt-1 inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground shadow-raised transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
        >
          Browse files
        </button>
      </div>

      <div role="status" aria-live="polite" className="empty:hidden">
        {message && (
          <div className="flex flex-col gap-1 text-xs leading-5 font-medium text-destructive">
            {Array.isArray(message) ? message.map((line) => <p key={line}>{line}</p>) : <p>{message}</p>}
          </div>
        )}
      </div>

      {files.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Files">
          {files.map((file) => (
            <FileRow key={file.id} file={file} onRemove={onRemove} onRetry={onRetry} />
          ))}
        </ul>
      )}
    </div>
  );
}

function FileRow({ file, onRemove, onRetry }: { file: UploadFile; onRemove?: (id: string) => void; onRetry?: (id: string) => void }) {
  const uploading = file.status === "uploading";
  return (
    <li
      data-status={file.status}
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground",
        file.status === "error" && "border-destructive",
      )}
    >
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <FileIcon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="truncate text-sm leading-5 font-medium">{file.name}</span>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {uploading ? `${Math.round(file.progress)}%` : formatBytes(file.size)}
          </span>
        </div>
        {(uploading || file.status === "queued") && (
          <div
            role="progressbar"
            aria-label={`Uploading ${file.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(file.progress)}
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-200 ease-standard motion-reduce:transition-none"
              style={{ width: `${file.progress}%` }}
            />
          </div>
        )}
        {file.status === "done" && (
          <span className="inline-flex items-center gap-1 text-xs text-success">
            <CheckCircle2Icon aria-hidden="true" className="size-3.5" />
            Uploaded
          </span>
        )}
        {file.status === "error" && (
          <span role="alert" className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
            <AlertCircleIcon aria-hidden="true" className="size-3.5" />
            {file.error ?? "Upload failed"}
          </span>
        )}
      </div>
      {file.status === "error" && onRetry && (
        <RowButton label={`Retry ${file.name}`} onClick={() => onRetry(file.id)}>
          <RotateCcwIcon className="size-4" />
        </RowButton>
      )}
      {onRemove && (
        <RowButton label={uploading ? `Cancel ${file.name}` : `Remove ${file.name}`} onClick={() => onRemove(file.id)}>
          <XIcon className="size-4" />
        </RowButton>
      )}
    </li>
  );
}

function RowButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-accent-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring pointer-coarse:size-10"
    >
      {children}
    </button>
  );
}

export { FileDropzone, formatBytes, type FileDropzoneProps, type UploadFile, type UploadStatus };
