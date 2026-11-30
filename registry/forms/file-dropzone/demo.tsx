import { useEffect, useRef, useState } from "react";
import { FileDropzone, type UploadFile } from "@/registry/forms/file-dropzone";
import type { Demo } from "@/registry/types";

const accept = { "application/pdf": [".pdf"], "image/png": [".png"], "image/jpeg": [".jpg", ".jpeg"] };

/** Fake uploader: ramps progress in steps. A file whose name contains "corrupt" fails at 60%. */
function useFakeUploads(initial: UploadFile[] = []) {
  const [files, setFiles] = useState<UploadFile[]>(initial);
  const timers = useRef(new Map<string, number>());

  const start = (id: string) => {
    window.clearInterval(timers.current.get(id));
    const timer = window.setInterval(() => {
      setFiles((prev) =>
        prev.map((file) => {
          if (file.id !== id || file.status === "error" || file.status === "done") return file;
          const next = Math.min(file.progress + 6 + Math.random() * 10, 100);
          if (file.name.includes("corrupt") && next > 60) {
            window.clearInterval(timers.current.get(id));
            return { ...file, status: "error", progress: 60, error: "Upload failed: the PDF could not be read." };
          }
          if (next >= 100) {
            window.clearInterval(timers.current.get(id));
            return { ...file, status: "done", progress: 100 };
          }
          return { ...file, status: "uploading", progress: next };
        }),
      );
    }, 260);
    timers.current.set(id, timer);
  };

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((timer) => window.clearInterval(timer));
  }, []);

  return {
    files,
    add: (added: File[]) => {
      const entries = added.map<UploadFile>((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        status: "uploading",
        progress: 0,
      }));
      setFiles((prev) => [...prev, ...entries]);
      entries.forEach((entry) => start(entry.id));
    },
    remove: (id: string) => {
      window.clearInterval(timers.current.get(id));
      setFiles((prev) => prev.filter((file) => file.id !== id));
    },
    retry: (id: string) => {
      setFiles((prev) => prev.map((file) => (file.id === id ? { ...file, name: file.name.replace("corrupt", "fixed"), status: "uploading", progress: 0, error: undefined } : file)));
      window.setTimeout(() => start(id), 0);
    },
  };
}

function InteractiveDemo() {
  const uploads = useFakeUploads();
  return (
    <div className="w-full max-w-lg">
      <FileDropzone
        label="Drop receipts here"
        hint="PDF, PNG or JPG up to 5 MB, 4 files at most. Name a file 'corrupt' to see a failure."
        accept={accept}
        maxSize={5 * 1024 * 1024}
        maxFiles={4}
        files={uploads.files}
        onFilesAdded={uploads.add}
        onRemove={uploads.remove}
        onRetry={uploads.retry}
      />
    </div>
  );
}

const sample: UploadFile[] = [
  { id: "1", name: "Q3-statement-northwind.pdf", size: 2_481_220, status: "done", progress: 100 },
  { id: "2", name: "receipt-rotterdam-0412.jpg", size: 1_204_880, status: "uploading", progress: 64 },
  { id: "3", name: "corrupt-vat-return.pdf", size: 3_990_100, status: "error", progress: 60, error: "Upload failed: the PDF could not be read." },
];

export const demos: Demo[] = [
  {
    name: "Interactive upload",
    description: "Drop or browse (Tab to the button, Enter). Rejected files explain why; each upload can be cancelled, retried or removed.",
    layout: "padded",
    render: () => <InteractiveDemo />,
  },
  {
    name: "Done, uploading and failed",
    layout: "padded",
    render: () => (
      <div className="w-full max-w-lg">
        <FileDropzone
          label="Add supporting documents"
          hint="PDF up to 10 MB."
          accept={{ "application/pdf": [".pdf"] }}
          files={sample}
          onFilesAdded={() => {}}
          onRemove={() => {}}
          onRetry={() => {}}
        />
      </div>
    ),
  },
  {
    name: "Limit reached and disabled",
    layout: "padded",
    render: () => (
      <div className="flex w-full max-w-lg flex-col gap-6">
        <FileDropzone
          label="Attach photos"
          maxFiles={1}
          files={[{ id: "p", name: "damaged-pallet-04.jpg", size: 842_000, status: "done", progress: 100 }]}
          onFilesAdded={() => {}}
          onRemove={() => {}}
        />
        <FileDropzone label="Import contacts" hint="Locked while the previous import finishes." disabled files={[]} onFilesAdded={() => {}} />
      </div>
    ),
  },
];
