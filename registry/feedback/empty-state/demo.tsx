import { useState } from "react";
import { CloudAlertIcon, FileTextIcon, SearchXIcon, UsersIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import type { Demo } from "@/registry/types";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "./index";

function FirstUse() {
  return (
    <Empty className="w-full max-w-xl">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileTextIcon />
        </EmptyMedia>
        <EmptyTitle>No invoices yet</EmptyTitle>
        <EmptyDescription>Create your first invoice and it will show up here with its payment status. Most teams send one in under two minutes.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Create invoice</Button>
        <Button variant="outline">Import from CSV</Button>
      </EmptyContent>
    </Empty>
  );
}

const people = ["Priya Raman", "Tomás Ibarra", "Wei Chen", "Amara Okafor", "Lena Fischer", "Marcus Bell"];

function NoResults() {
  const [query, setQuery] = useState("Okonkwo");
  const [status, setStatus] = useState("Archived");
  const filtered = query || status ? [] : people;
  return (
    <div className="w-full max-w-xl space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {query && (
          <span className="rounded-full border bg-card px-3 py-1">
            Search: <span className="font-medium">{query}</span>
          </span>
        )}
        {status && (
          <span className="rounded-full border bg-card px-3 py-1">
            Status: <span className="font-medium">{status}</span>
          </span>
        )}
      </div>
      {filtered.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>No teammates match these filters</EmptyTitle>
            <EmptyDescription>No archived teammate matches "{query}". Try a different spelling or remove a filter.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setStatus("");
              }}
            >
              Clear all filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="divide-y divide-border rounded-lg border bg-card text-sm">
          {filtered.map((p) => (
            <li key={p} className="flex items-center gap-3 px-4 py-2.5">
              <UsersIcon className="size-4 text-muted-foreground" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ErrorRetry() {
  const [loading, setLoading] = useState(false);
  const retry = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 1600);
  };
  return (
    <Empty className="w-full max-w-xl">
      <EmptyHeader>
        <EmptyMedia variant="icon" tone="error">
          <CloudAlertIcon />
        </EmptyMedia>
        <EmptyTitle>Could not load transactions</EmptyTitle>
        <EmptyDescription>The ledger service did not respond (HTTP 504). Your data is safe. Last successful sync was at 09:14.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button loading={loading} loadingText="Retrying…" onClick={retry}>
          Try again
        </Button>
        <Button variant="ghost">Contact support</Button>
      </EmptyContent>
    </Empty>
  );
}

function Compact() {
  return (
    <div className="w-[21rem] max-w-full rounded-lg border bg-card">
      <div className="border-b px-4 py-3 text-sm font-medium">Open disputes</div>
      <Empty className="rounded-none border-0 p-6 md:p-6">
        <EmptyHeader>
          <EmptyTitle as="h3" className="text-base">
            Nothing to review
          </EmptyTitle>
          <EmptyDescription>New disputes land here within a minute of the bank filing them.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

export const demos: Demo[] = [
  { name: "First use", description: "Explain what will live here and offer the one next step.", render: () => <FirstUse /> },
  { name: "No results", description: "Names the active filters and offers a one-click way out.", render: () => <NoResults /> },
  { name: "Error with retry", description: "Retry shows a loading state on the button; the data-safe sentence reduces panic.", render: () => <ErrorRetry /> },
  { name: "Compact, inside a card", render: () => <Compact /> },
];
