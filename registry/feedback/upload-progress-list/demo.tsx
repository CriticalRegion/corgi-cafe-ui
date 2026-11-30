import { useEffect, useState } from "react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { UploadProgressList, type UploadItem } from "./index";

const MB = 1024 ** 2;

const mixed: UploadItem[] = [
  { id: "1", name: "march-statement-meridian.pdf", size: 2.4 * MB, status: "done" },
  { id: "2", name: "receipts-q1-scans.zip", size: 148 * MB, status: "uploading", progress: 63, speed: "6.2 MB/s" },
  { id: "3", name: "vendor-w9-harbourline.pdf", size: 612 * 1024, status: "processing" },
  { id: "4", name: "payroll-export-2026-03.csv", size: 18.7 * MB, status: "error", error: "Rejected: file exceeds the 10 MB CSV limit" },
  { id: "5", name: "board-pack-draft-v7.pptx", size: 54 * MB, status: "queued" },
];

function Mixed() {
  const [items, setItems] = useState(mixed);
  return (
    <div className="w-full max-w-lg">
      <UploadProgressList
        items={items}
        onCancel={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        onRetry={(id) => setItems((l) => l.map((i) => (i.id === id ? { ...i, status: "queued", error: undefined } : i)))}
      />
    </div>
  );
}

const names: [string, number][] = [
  ["site-photos-dock-b.zip", 96 * MB],
  ["delivery-manifest-0331.xlsx", 3.1 * MB],
  ["customs-declaration-eu.pdf", 1.2 * MB],
  ["forklift-inspection.mp4", 212 * MB],
];

function Live() {
  const make = (): UploadItem[] => names.map(([name, size], i) => ({ id: String(i), name, size, status: i === 0 ? "uploading" : "queued", progress: 0 }));
  const [items, setItems] = useState<UploadItem[]>(make);
  const [run, setRun] = useState(0);

  useEffect(() => {
    // Upload ticker: advance the active file, then start the next queued one.
    const upload = window.setInterval(() => {
      setItems((list) => {
        const up = list.find((i) => i.status === "uploading");
        if (!up) {
          const next = list.find((i) => i.status === "queued");
          return next ? list.map((i) => (i.id === next.id ? { ...i, status: "uploading", progress: 0 } : i)) : list;
        }
        const progress = Math.min(100, (up.progress ?? 0) + 9 + (Number(up.id) % 3) * 5);
        return list.map((i) => (i.id !== up.id ? i : progress < 100 ? { ...i, progress, speed: "5.8 MB/s" } : { ...i, progress: 100, status: "processing" }));
      });
    }, 350);
    // Server-side processing finishes later; one file fails the virus scan.
    const process = window.setInterval(() => {
      setItems((list) => {
        const p = list.find((i) => i.status === "processing");
        if (!p) return list;
        return list.map((i) => (i.id !== p.id ? i : p.id === "2" ? { ...i, status: "error", error: "Virus scan service unavailable" } : { ...i, status: "done" }));
      });
    }, 1500);
    return () => {
      window.clearInterval(upload);
      window.clearInterval(process);
    };
  }, [run]);

  return (
    <div className="w-full max-w-lg space-y-3">
      <UploadProgressList
        title="Dock B uploads"
        items={items}
        onCancel={(id) => setItems((l) => l.filter((i) => i.id !== id))}
        onRetry={(id) => setItems((l) => l.map((i) => (i.id === id ? { ...i, status: "queued", progress: 0, error: undefined } : i)))}
        onRemove={(id) => setItems((l) => l.filter((i) => i.id !== id))}
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          setItems(make());
          setRun((r) => r + 1);
        }}
      >
        Restart demo
      </Button>
    </div>
  );
}

function AllDone() {
  return (
    <div className="w-full max-w-lg">
      <UploadProgressList
        items={[
          { id: "a", name: "lease-agreement-unit-4.pdf", size: 1.8 * MB, status: "done" },
          { id: "b", name: "insurance-certificate.pdf", size: 640 * 1024, status: "done" },
        ]}
        onRemove={() => undefined}
      />
    </div>
  );
}

export const demos: Demo[] = [
  { name: "Every state", description: "Done, uploading at 63%, processing, failed with retry, and queued.", layout: "padded", render: () => <Mixed /> },
  { name: "Live queue", description: "One file at a time; the summary updates per file, not per percent.", layout: "padded", render: () => <Live /> },
  { name: "All uploaded", layout: "padded", render: () => <AllDone /> },
];
