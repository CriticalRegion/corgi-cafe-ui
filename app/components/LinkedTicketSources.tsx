import { useEffect, useRef, useState } from "react";
import { CheckCircle2Icon, LinkIcon, MailIcon, TrainFrontIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";

export type DemoTicketSource = "email" | "booking";
export interface TicketImportResult { added: number; found: number }

const SOURCES = [
  { id: "email" as const, name: "Email inbox", description: "Find booking confirmations and e-tickets in an inbox.", icon: MailIcon },
  { id: "booking" as const, name: "Booking app", description: "Bring booked journeys into your wallet automatically.", icon: TrainFrontIcon },
];

export function LinkedTicketSources({ onImport }: { onImport: (source: DemoTicketSource) => TicketImportResult }) {
  const [linked, setLinked] = useState<Record<DemoTicketSource, boolean>>({ email: false, booking: false });
  const [busy, setBusy] = useState<DemoTicketSource | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const timer = useRef<number | null>(null);
  const busyRef = useRef(false);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function link(source: DemoTicketSource) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(source);
    setError(false);
    setMessage("Simulating a connection and checking for example train tickets…");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      try {
        const result = onImport(source);
        setLinked((current) => ({ ...current, [source]: true }));
        setMessage(result.added
          ? `${result.added} example ${result.added === 1 ? "ticket was" : "tickets were"} added to your wallet automatically. Existing tickets and claims were kept.`
          : `All ${result.found} example tickets from this source are already in your wallet. No duplicates were added.`);
      } catch {
        setError(true);
        setMessage("The example tickets could not be imported. Your saved wallet is unchanged. Try linking again.");
      } finally {
        busyRef.current = false;
        setBusy(null);
      }
    }, 700);
  }

  return (
    <section aria-labelledby="ticket-sources-title" className="space-y-4 rounded-xl border bg-card p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary"><LinkIcon className="size-5" aria-hidden="true" /></span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Your tickets, without the typing</p>
          <h2 id="ticket-sources-title" className="mt-1 text-xl font-semibold tracking-tight">Link a ticket source</h2>
          <p className="mt-1 text-sm text-muted-foreground">Try linking email or a booking app and watch example tickets appear in your wallet.</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {SOURCES.map((source) => (
          <div key={source.id} className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center gap-2">
              <source.icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <h3 className="text-sm font-semibold">{source.name}</h3>
              {linked[source.id] && <span className="ml-auto inline-flex items-center gap-1 text-xs text-success"><CheckCircle2Icon className="size-3" />Demo linked</span>}
            </div>
            <p className="text-sm text-muted-foreground">{source.description}</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" disabled={busy !== null} onClick={() => link(source.id)}>
                {busy === source.id ? "Importing examples…" : linked[source.id] ? "Sync demo tickets" : "Link demo source"}
              </Button>
              {linked[source.id] && <Button type="button" size="sm" variant="ghost" disabled={busy !== null} onClick={() => {
                setLinked((current) => ({ ...current, [source.id]: false }));
                setError(false);
                setMessage("Demo source unlinked. Imported tickets and claim drafts remain in your wallet.");
              }}>Unlink</Button>}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">Simulated connections only—no real inbox or booking account is accessed. Links last for this visit; imported example tickets use your existing browser wallet.</p>
      {message && <p role={error ? "alert" : "status"} className={`rounded-md border px-3 py-2 text-sm ${error ? "border-destructive/30 text-destructive" : "bg-accent/40"}`}>{message}</p>}
      {Object.values(linked).some(Boolean) && <Button type="button" size="sm" variant="outline" onClick={() => {
        const wallet = document.getElementById("wallet-title");
        wallet?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
        wallet?.focus({ preventScroll: true });
      }}>View imported tickets</Button>}
    </section>
  );
}
