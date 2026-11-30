import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { AlertCircleIcon, CheckCircle2Icon, ExternalLinkIcon, HomeIcon, MoonIcon, PaletteIcon, SearchIcon, ShieldCheckIcon, SunIcon, TrainFrontIcon } from "lucide-react";
import { Button } from "@/registry/actions/button";
import { CopyButton } from "@/registry/actions/copy-button";
import { StatusBadge } from "@/registry/data/status-badge";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/feedback/empty-state";
import { Toaster } from "@/registry/feedback/toast-sonner";
import { SelectField } from "@/registry/forms/select";
import { SegmentedControl, SegmentedControlItem } from "@/registry/forms/segmented-control";
import { Input } from "@/registry/forms/text-field";
import { PageHeader } from "@/registry/layout/page-header";
import {
  AppTopbar,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/registry/navigation/app-shell";
import { DEMO_PROFILE, ManagedClaimDemo, type PassengerProfile } from "./components/ManagedClaimDemo";
import { PassengerOnboarding } from "./components/PassengerOnboarding";
import { LinkedTicketSources, type DemoTicketSource, type TicketImportResult } from "./components/LinkedTicketSources";
import { OwedBanner } from "./components/OwedBanner";
import { TicketParseError, WalletLoading } from "./components/States";
import { buildJourneys, draftClaim } from "./lib/refund";
import { SEED_JOURNEYS } from "./lib/seed";
import { parseTicket } from "./lib/tickets";
import { readDemoProfile, validateDemoProfile, writeDemoProfile, type DemoProfile, type DemoProfileReadResult } from "./lib/demo-profile";
import { SAMPLE_EMAILS } from "./lib/types";
import { ClaimDrafts } from "./pages/ClaimDrafts";
import { Wallet } from "./pages/Wallet";
import type { Claim, Journey, Ticket } from "./lib/types";
import { categories, entries, galleryHref, importLine, loadExports, matches, type KitEntry } from "./kit";
import { THEMES, useTheme, type Mode } from "./theme";

// ---- tiny hash router: #/ (home), #/kit, #/kit/<category> ------------------------------------
const subscribe = (cb: () => void) => (window.addEventListener("hashchange", cb), () => window.removeEventListener("hashchange", cb));
function useHash() {
  return useSyncExternalStore(subscribe, () => window.location.hash.replace(/^#\/?/, ""), () => "");
}

const NAV = [
  { id: "", label: "Home", icon: HomeIcon },
];

export function App() {
  const hash = useHash();
  const [page, sub] = hash.split("/");
  const { theme, setTheme, mode, setMode } = useTheme();

  return (
    <SidebarProvider className="h-dvh min-h-0">
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Corgi Cafe" asChild>
                <a href="#/">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                    <TrainFrontIcon />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col leading-tight">
                    <span className="truncate font-display text-sm font-semibold">Delay Repay</span>
                    <span className="truncate text-xs text-sidebar-foreground/60">Passenger companion</span>
                  </span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.id}>
                  <SidebarMenuButton isActive={page === n.id} tooltip={n.label} asChild>
                    <a href={`#/${n.id}`}>
                      <n.icon />
                      <span>{n.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset className="min-h-0 overflow-y-auto">
        <AppTopbar>
          <SidebarTrigger />
          <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
          <span className="min-w-0 truncate text-sm font-medium">{page === "kit" ? "UI kit" : "Your journeys"}</span>
          <div className="ml-auto flex items-center gap-2">
            <SegmentedControl aria-label="Colour mode" value={mode} onValueChange={(v) => v && setMode(v as Mode)}>
              <SegmentedControlItem value="light" aria-label="Light mode">
                <SunIcon />
              </SegmentedControlItem>
              <SegmentedControlItem value="dark" aria-label="Dark mode">
                <MoonIcon />
              </SegmentedControlItem>
            </SegmentedControl>
          </div>
        </AppTopbar>

        <div className="app-canvas mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
          {page === "kit" ? (
            <KitPage category={sub} theme={theme} setTheme={setTheme} />
          ) : (
            <HomePage />
          )}
        </div>
      </SidebarInset>

      <Toaster />
    </SidebarProvider>
  );
}

// ---- Home: where the product gets built ---------------------------------------------------------
function HomePage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string; ticketError?: boolean } | null>(null);
  const [isChecking, startChecking] = useTransition();
  const [saved, setSaved] = useState(() => readHomeData());
  const [storageError, setStorageError] = useState(saved.storageError);
  const [canPersist, setCanPersist] = useState(saved.canPersist);
  const tickets = saved.tickets;
  const claims = saved.claims;
  const journeys = useMemo(() => buildJourneys(tickets), [tickets]);
  const [profileLoad] = useState<DemoProfileReadResult>(() => readDemoProfile());
  const [profile, setProfile] = useState<DemoProfile | null>(() => profileLoad.status === "valid" ? profileLoad.profile : null);
  const [onboardingOpen, setOnboardingOpen] = useState(() => profileLoad.status !== "valid");
  const [profileStorageAllowed, setProfileStorageAllowed] = useState(() => profileLoad.status === "empty" || profileLoad.status === "valid");
  const [profileStorageNotice, setProfileStorageNotice] = useState(() =>
    profileLoad.status === "invalid" || profileLoad.status === "unavailable" ? profileLoad.message : "",
  );
  const [pendingJourney, setPendingJourney] = useState<Journey | null>(null);
  const [activeClaimId, setActiveClaimId] = useState<string | null>(null);
  const [claimOpenCount, setClaimOpenCount] = useState(0);
  const activeClaim = claims.find((c) => c.id === activeClaimId) ?? null;

  useEffect(() => {
    if (!activeClaimId) return;
    const el = document.getElementById("managed-claim");
    el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    el?.focus({ preventScroll: true });
  }, [activeClaimId, claimOpenCount]);

  function createClaim(journey: Journey) {
    setClaimOpenCount((count) => count + 1);
    const existing = claims.find((claim) => claim.journey.ticket.id === journey.ticket.id);
    if (existing) { setActiveClaimId(existing.id); return; }
    try {
      const claim = draftClaim(journey);
      setSaved((current) => current.claims.some((c) => c.journey.ticket.id === journey.ticket.id) ? current : { ...current, claims: [...current.claims, claim] });
      setActiveClaimId(claim.id);
      setMessage({ tone: "success", text: "Your claim form is filled in below. The draft is also saved for copying or download." });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "This journey could not be drafted." });
    }
  }

  function openClaim(journey: Journey) {
    if (!profile) {
      setPendingJourney(journey);
      setOnboardingOpen(true);
      return;
    }
    createClaim(journey);
  }

  useEffect(() => {
    if (!pendingJourney || !onboardingOpen) return;
    const input = document.getElementById("passenger-name");
    input?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" });
    input?.focus({ preventScroll: true });
  }, [pendingJourney, onboardingOpen]);

  function importLinkedTickets(source: DemoTicketSource): TicketImportResult {
    const imported = SEED_JOURNEYS
      .filter((journey) => source === "booking" || ["Avanti West Coast", "LNER", "GWR"].includes(journey.ticket.operator))
      .map((journey) => journey.ticket);
    buildJourneys(imported);
    const added = imported.filter((ticket) => !tickets.some((existing) => sameTicket(existing, ticket))).length;
    setSaved((current) => ({
      ...current,
      tickets: [...current.tickets, ...imported.filter((ticket) => !current.tickets.some((existing) => sameTicket(existing, ticket)))],
    }));
    return { added, found: imported.length };
  }

  function runDemoClaim() {
    const seed = SEED_JOURNEYS.find((j) => j.ticket.id === "t-avanti")!.ticket;
    const ticket = tickets.find((item) => sameTicket(item, seed)) ?? seed;
    try {
      const [journey] = buildJourneys([ticket]);
      if (ticket === seed) setSaved((current) => current.tickets.some((item) => sameTicket(item, seed)) ? current : { ...current, tickets: [...current.tickets, seed] });
      openClaim(journey);
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "The demo journey could not be loaded." });
    }
  }

  function savePassengerProfile(next: DemoProfile, startDemo = false) {
    const validated = validateDemoProfile(next);
    if (!validated) return;
    let notice = "";
    if (profileStorageAllowed) {
      try {
        writeDemoProfile(validated);
      } catch {
        notice = "Your details are active for this visit, but browser storage could not save them. They may not be here after you leave.";
      }
    } else {
      notice = "Your details are active for this visit only. Browser storage was not changed; choose “Try saving / replace saved demo details” first if you want to save them.";
    }
    setProfile(validated);
    setProfileStorageNotice(notice);
    setOnboardingOpen(false);
    if (pendingJourney) {
      const journey = pendingJourney;
      setPendingJourney(null);
      createClaim(journey);
    } else if (startDemo) {
      const seed = SEED_JOURNEYS.find((journey) => journey.ticket.id === "t-avanti")!.ticket;
      const ticket = tickets.find((item) => sameTicket(item, seed)) ?? seed;
      setSaved((current) => current.tickets.some((item) => sameTicket(item, ticket)) ? current : { ...current, tickets: [...current.tickets, ticket] });
      createClaim(buildJourneys([ticket])[0]);
    }
  }

  function updateClaimProfile(next: PassengerProfile) {
    if (!profile) return;
    const updated: DemoProfile = { ...profile, name: next.name, email: next.email };
    setProfile(updated);
    const validated = validateDemoProfile(updated);
    if (!validated) {
      setProfileStorageNotice("Your edits are active in this claim for now. Enter a valid name and email to save them in this browser.");
      return;
    }
    if (!profileStorageAllowed) {
      setProfileStorageNotice("Your edits are active for this visit only. Browser storage was not changed.");
      return;
    }
    try {
      writeDemoProfile(validated);
      setProfileStorageNotice("");
    } catch {
      setProfileStorageNotice("Your edits are active for this visit, but browser storage could not save them.");
    }
  }

  useEffect(() => {
    if (!canPersist) return;
    try {
      window.localStorage.setItem(HOME_STORAGE_KEY, JSON.stringify({ version: 1, tickets, claims }));
      setStorageError("");
    } catch {
      setStorageError("Your changes are still here for this visit, but your browser could not save them. Check available storage and keep this tab open before leaving.");
      setCanPersist(false);
    }
  }, [tickets, claims, canPersist]);

  function addTicket() {
    startChecking(() => {
      try {
        const ticket = parseTicket(email);
        if (tickets.some((item) => sameTicket(item, ticket))) {
          setMessage({ tone: "error", text: "That ticket is already in your wallet. No duplicate was added." });
          return;
        }
        // Check against the demo rail timetable before accepting it into the wallet.
        buildJourneys([ticket]);
        setSaved((current) => ({
          ...current,
          tickets: current.tickets.some((item) => sameTicket(item, ticket)) ? current.tickets : [...current.tickets, ticket],
        }));
        setEmail("");
        setMessage({ tone: "success", text: `${ticket.fromName} to ${ticket.toName} is now in your wallet.` });
      } catch (error) {
        setMessage({ tone: "error", ticketError: true, text: error instanceof Error ? error.message : "We couldn't read that ticket. Check the email and try again." });
      }
    });
  }

  function loadTeamDemo() {
    startChecking(() => {
      const demoTickets = SEED_JOURNEYS.map((journey) => journey.ticket);
      // Validate first; merging must never discard a saved wallet or its drafts.
      buildJourneys(demoTickets);
      const added = demoTickets.filter((ticket) => !tickets.some((item) => sameTicket(item, ticket))).length;
      setSaved((current) => ({
        ...current,
        tickets: [...current.tickets, ...demoTickets.filter((ticket) => !current.tickets.some((item) => sameTicket(item, ticket)))],
      }));
      setMessage({ tone: "success", text: added
        ? `Added ${added} demo ${added === 1 ? "journey" : "journeys"}. Your existing tickets and drafts were kept.`
        : "All five demo journeys are already in your wallet. No duplicates were added." });
    });
  }

  function addSample(sample: string) {
    setEmail(sample);
    setMessage(null);
  }

  return (
    <div className="home-stack space-y-8">
      <header className="max-w-3xl pb-1 pt-3 sm:pt-6">
        <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.16em] text-primary">
          <span className="h-px w-6 bg-primary" /> Delay Repay · UK rail demo
        </p>
        <h1 className="page-intro max-w-2xl font-display text-4xl font-semibold leading-[1.04] text-foreground sm:text-[3.35rem]">
          The train was late.<br className="hidden sm:block" /> Your next move isn’t.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
          Check your ticket, see what the delay could mean, and leave with a claim ready to review.
        </p>
      </header>
      <LinkedTicketSources onImport={importLinkedTickets} />
      {profile ? (
        <>
          <section className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[.1em] text-primary">Your details</p>
              <p className="mt-1 truncate text-sm font-medium">{profile.name} <span className="font-normal text-muted-foreground">· {profile.email}</span></p>
            </div>
            <Button type="button" size="sm" variant="outline" className="w-full shrink-0 sm:w-auto" onClick={() => setOnboardingOpen(true)}>Edit details</Button>
          </section>
          {onboardingOpen && (
            <PassengerOnboarding
              profile={profile}
              storageNotice={profileStorageNotice}
              onAllowStorage={() => { setProfileStorageAllowed(true); setProfileStorageNotice("You chose to try saving details here. Existing unreadable demo details may be replaced only when you continue."); }}
              onContinue={savePassengerProfile}
              onCancel={() => setOnboardingOpen(false)}
            />
          )}
        </>
      ) : onboardingOpen ? (
        <PassengerOnboarding
          profile={null}
          storageNotice={profileStorageNotice}
          onAllowStorage={() => { setProfileStorageAllowed(true); setProfileStorageNotice("You chose to try saving details here. Existing unreadable demo details may be replaced only when you continue."); }}
          onContinue={savePassengerProfile}
          onCancel={() => { setOnboardingOpen(false); setPendingJourney(null); }}
        />
      ) : (
        <section className="flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-relaxed">Passenger details are needed before preparing a claim. You can still browse journeys and sample tickets.</p>
          <Button type="button" size="sm" className="w-full shrink-0 sm:w-auto" onClick={() => setOnboardingOpen(true)}>Set up demo details</Button>
        </section>
      )}
      {profileStorageNotice && profile && !onboardingOpen && <p role="status" className="rounded-lg border border-warning/30 bg-warning/5 px-3 py-2 text-sm">{profileStorageNotice}</p>}
      <section aria-label="Demo claim" className="demo-spotlight flex flex-col gap-4 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative z-10 max-w-2xl">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">See the whole journey, start to finish <StatusBadge tone="warning" size="sm">Simulated</StatusBadge></p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Avanti London Euston → Manchester. We’ll prepare the claim and walk through five simulated stages. Nothing is submitted or sent.</p>
        </div>
        <Button type="button" onClick={runDemoClaim} className="relative z-10 w-full shrink-0 shadow-sm transition-transform hover:-translate-y-0.5 sm:w-auto"><TrainFrontIcon />Run the live demo</Button>
      </section>
      <section className="rounded-xl border bg-card p-4 sm:p-7">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent font-mono text-xs font-semibold text-primary">01</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.13em] text-primary">Start with your ticket</p>
              <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">Check a journey</h2>
            </div>
          </div>
          <form className="mt-6 space-y-3" onSubmit={(event) => { event.preventDefault(); addTicket(); }}>
            <label htmlFor="ticket-email" className="block text-sm font-medium">Ticket email</label>
            <textarea
              id="ticket-email"
              value={email}
              onChange={(event) => { setEmail(event.target.value); setMessage(null); }}
              placeholder="Paste the e-ticket email text here…"
              rows={7}
              className="ticket-entry w-full resize-y rounded-lg border bg-background px-3.5 py-3 font-mono text-sm leading-relaxed outline-none"
              aria-describedby="email-help"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p id="email-help" className="max-w-lg text-xs leading-relaxed text-muted-foreground">We only read the pasted text in this browser. No account or email connection needed.</p>
              <Button type="submit" disabled={!email.trim() || isChecking} className="w-full sm:w-auto">
                <SearchIcon />
                {isChecking ? "Checking…" : "Check ticket"}
              </Button>
            </div>
          </form>
          <div className="mt-5 border-t pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[.1em] text-muted-foreground">No ticket to hand? Try a sample.</p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_EMAILS.map((sample, index) => {
                const operator = index === 0 ? "Avanti West Coast" : index === 1 ? "LNER" : "GWR";
                return <Button key={operator} type="button" size="sm" variant="outline" onClick={() => addSample(sample)}>{operator}</Button>;
              })}
              <Button type="button" size="sm" disabled={isChecking} onClick={loadTeamDemo}>Load team demo</Button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Load five example journeys for a £47.28 estimate. Existing tickets and drafts stay put.</p>
          </div>
        </div>
      </section>

      <div className="demo-disclosure flex items-start gap-3 rounded-xl border border-primary/15 px-4 py-3.5">
        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">A safe-to-try demo.</span> Delays come from an example timetable. Claim steps are simulated in this browser only — no claim, email or payment is sent.
        </p>
      </div>

      {storageError && (
        <div role="alert" className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div><p className="font-semibold">Browser storage needs attention</p><p className="mt-1 text-muted-foreground">{storageError}</p></div>
        </div>
      )}
      {message?.ticketError ? (
        <TicketParseError message={message.text} onRetry={() => {
          setMessage(null);
          document.getElementById("ticket-email")?.focus();
        }} />
      ) : message && (
        <div role={message.tone === "error" ? "alert" : "status"} className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${message.tone === "error" ? "border-destructive/30 bg-destructive/5 text-destructive" : "border-success/30 bg-success-soft text-foreground"}`}>
          {message.tone === "error" ? <AlertCircleIcon className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-success" />}
          <span>{message.text}</span>
        </div>
      )}

      <OwedBanner journeys={journeys} loading={isChecking} />
      {isChecking ? <WalletLoading count={Math.max(1, journeys.length)} /> : <Wallet
        journeys={journeys}
        onDraft={openClaim}
        drafted={claims.map((c) => c.journey.ticket.id)}
      />}
      {activeClaim && (
        <ManagedClaimDemo key={activeClaim.id} claim={activeClaim} profile={profile ?? DEMO_PROFILE} onProfileChange={updateClaimProfile} onClose={() => setActiveClaimId(null)} />
      )}
      <ClaimDrafts claims={claims} />
    </div>
  );
}

const HOME_STORAGE_KEY = "corgi-cafe.delay-repay.home.v1";

function sameTicket(first: Ticket, second: Ticket): boolean {
  return first.id === second.id || (
    first.bookingRef.toUpperCase() === second.bookingRef.toUpperCase() &&
    first.from === second.from && first.to === second.to && first.departs === second.departs
  );
}

function readHomeData(): { tickets: Ticket[]; claims: Claim[]; storageError: string; canPersist: boolean } {
  try {
    const raw = window.localStorage.getItem(HOME_STORAGE_KEY);
    if (raw === null) {
      // Start empty so choosing and checking a sample demonstrates the complete flow.
      return { tickets: [], claims: [], storageError: "", canPersist: true };
    }
    const parsed = JSON.parse(raw) as { version?: number; tickets?: Ticket[]; claims?: Claim[] };
    if (parsed.version !== 1 || !Array.isArray(parsed.tickets) || !Array.isArray(parsed.claims)) {
      throw new Error("Saved wallet data has an unexpected format.");
    }
    const tickets = parsed.tickets;
    const claims = parsed.claims;
    if (tickets.some((ticket) => !ticket ||
      [ticket.id, ticket.operator, ticket.from, ticket.to, ticket.fromName, ticket.toName, ticket.departs, ticket.arrives, ticket.bookingRef].some((field) => typeof field !== "string" || !field) ||
      !["single", "return"].includes(ticket.type) || !["email", "photo", "sample"].includes(ticket.source))) {
      throw new Error("Saved wallet data could not be read safely.");
    }
    // Validate saved ticket records against the supported demo timetable before rendering them.
    const journeys = buildJourneys(tickets);
    if (claims.some((claim) => !claim || typeof claim.id !== "string" || typeof claim.body !== "string" || !claim.journey?.ticket?.id)) {
      throw new Error("Saved claim drafts could not be read safely.");
    }
    const safeClaims = claims.map((claim) => {
      const journey = journeys.find((item) => item.ticket.id === claim.journey.ticket.id);
      if (!journey || claim.status !== "draft") throw new Error("A saved claim does not match this wallet.");
      // Rebuild dates, links and amounts from validated ticket data, not arbitrary saved fields.
      return draftClaim(journey);
    });
    return { tickets, claims: safeClaims, storageError: "", canPersist: true };
  } catch (error) {
    return {
      tickets: [],
      claims: [],
      storageError: `We couldn't read your saved wallet, so we have not replaced it or loaded demo tickets. ${error instanceof Error ? error.message : "Browser storage is unavailable."}`,
      canPersist: false,
    };
  }
}

function KitPage({ category, theme, setTheme }: { category?: string; theme: string; setTheme: (t: string) => void }) {
  const [cat, query0] = (category ?? "").split("?");
  const [q, setQ] = useState(() => new URLSearchParams(query0 ?? "").get("q") ?? "");
  const active = cat && categories.some((c) => c.id === cat) ? cat : "all";
  const list = useMemo(() => entries.filter((e) => (active === "all" || e.category === active) && matches(e, q)), [active, q]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="UI kit"
        description={`${entries.length} components, animations and page blocks from Hack Design. Import any of them from @/registry/… — no copying needed.`}
        actions={
          <Button asChild variant="outline">
            <a href={galleryHref()} target="_blank" rel="noreferrer">
              <PaletteIcon />
              Live gallery
            </a>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-[1fr_14rem] sm:items-end">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Search</span>
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="table, toast, upload, chart, hero…" aria-label="Search components" />
        </label>
        <SelectField
          label="Theme"
          value={theme}
          onValueChange={(v) => v && setTheme(v)}
          options={THEMES.map((t) => ({ value: t.id, label: t.name, description: t.useFor }))}
        />
      </div>

      <nav aria-label="Categories" className="flex flex-wrap gap-1.5">
        {[{ id: "all", count: entries.length }, ...categories].map((c) => (
          <Button key={c.id} asChild size="sm" variant={active === c.id ? "default" : "ghost"}>
            <a href={c.id === "all" ? "#/kit" : `#/kit/${c.id}`} aria-current={active === c.id ? "page" : undefined}>
              {c.id}
              <span className="tabular-nums opacity-60">{c.count}</span>
            </a>
          </Button>
        ))}
      </nav>

      {list.length === 0 ? (
        <Empty className="rounded-xl border border-dashed py-12">
          <EmptyHeader>
            <EmptyTitle>No component matches “{q}”</EmptyTitle>
            <EmptyDescription>Try a broader word, or clear the category filter.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => setQ("")}>
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((e) => (
            <KitCard key={e.id} entry={e} />
          ))}
        </ul>
      )}
    </div>
  );
}

function KitCard({ entry: e }: { entry: KitEntry }) {
  const [names, setNames] = useState<string[]>();
  useEffect(() => {
    let live = true;
    loadExports(e).then((n) => live && setNames(n));
    return () => {
      live = false;
    };
  }, [e]);
  const line = importLine(e, names);
  return (
    <li className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display font-semibold">{e.name}</h3>
          <p className="text-xs text-muted-foreground">
            {e.category} · {e.kind}
          </p>
        </div>
        <StatusBadge tone={e.tone === "expressive" ? "warning" : "neutral"} size="sm">
          {e.tone === "expressive" ? "hero only" : e.tone}
        </StatusBadge>
      </div>
      <p className="text-sm text-muted-foreground">{e.summary}</p>
      <div className="mt-auto flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
        <code className="min-w-0 flex-1 truncate font-mono text-xs" title={line}>
          {line}
        </code>
        <CopyButton value={line} label={`Copy import for ${e.name}`} size="icon-sm" variant="ghost" />
      </div>
      <div className="flex gap-2">
        <Button asChild size="sm" variant="outline">
          <a href={galleryHref(e.id)} target="_blank" rel="noreferrer">
            Live demo
            <ExternalLinkIcon />
          </a>
        </Button>
        {e.requires?.length ? (
          <span className="self-center truncate text-xs text-muted-foreground">uses {e.requires.join(", ")}</span>
        ) : null}
      </div>
    </li>
  );
}
