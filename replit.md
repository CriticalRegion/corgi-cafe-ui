# Corgi Cafe · Delay Repay Bot (Replit agent guide)

Hackathon theme: **save time**. Product: **Delay Repay Bot**. UK rail passengers are owed compensation for delayed trains but rarely claim it. The bot reads their tickets, checks the delay, works out the refund and drafts the claim.

## Run
- `npm run dev` serves everything on port 5000. The product is at `/app/`, the live component gallery is at `/site/`, and `/` redirects to the app.
- `npm run build` writes a static build to `dist/`; the deployment is static, with `publicDir = dist`.
- Needs Node 24 (the `nodejs-24` module in `.replit`). The repo scripts are TypeScript run directly by Node.

## Where code goes
- `app/App.tsx` holds the shell, the Home page (replace it with the ticket wallet) and the UI kit page. Add screens in `app/pages/`.
- `app/lib/types.ts` is the **shared contract** (Ticket, Delay, Journey, Claim, SAMPLE_EMAILS). Code against it and don't change it silently.
- `app/lib/rail.ts` is the mock delay data, `app/lib/tickets.ts` the parser, and `app/lib/refund.ts` the refund bands and claim text.

## UI: use the registry, don't hand-roll components
`registry/` holds 139 ready components, animations and page blocks (React 19 + Tailwind v4). Import them directly; nothing needs copying:
```ts
import { Button } from "@/registry/actions/button";
import { DataTable } from "@/registry/data/data-table";
import { toast } from "@/registry/feedback/toast-sonner";
```
- Find one: browse `/app/#/kit` (search, plus a copyable import line for each) or `/site/` (live demos), or read `CATALOG.md`, or run `npm run find -- <need>`.
- Before using an entry, read its `registry/<category>/<id>/demo.tsx` (the real API, with realistic data) and its `meta.json` (avoidWhen, states, a11y).
- Theme: `corgi` (`themes/corgi.css`, warm cream with corgi orange, WCAG AA). Use tokens (`bg-card`, `text-muted-foreground`, `bg-primary`, `font-display`), **never raw colours**.
- Entries with `tone: "expressive"` (beams, particles, globes) are for one hero moment only, never app chrome.
- Keep empty, loading, error and success states. Use `placeholder-art` instead of grey boxes.
- More guidance: `AGENTS.md`, `docs/UNSLOP.md` and `docs/MOTION.md`.
