# Unslop checklist

Generated UI tends to look the same everywhere: a purple gradient, a centred "Supercharge your workflow" headline, three icon cards, Inter at one weight, grey text, and a dashboard of four KPI tiles that each show +12.5%. Run this list before every demo. Each line names the tell, then what to do instead.

## Identity
- **One theme, applied fully.** Pick a theme in `themes/`. Don't mix accent colours across components and don't introduce raw hex values.
- **Typography carries the hierarchy.** Use `font-display` for headlines and model prose, `font-sans` for chrome, and `font-mono` plus `tabular-nums` for IDs, amounts and timestamps. Use at least three clearly different sizes on a screen.
- **No gradient text, no glow borders, no glass cards.** If a hero needs drama, use one `expressive` entry, once.
- **Icons label things; they aren't decoration.** No emoji as icons, and no icon on every card or heading.

## Content
- **Specific copy.** Write "Approve 3 invoices ($4,210.00)", not "Submit". Write "Settlement batch B-2291 is 12 minutes from cut-off", not "Welcome back!"
- **Realistic data.** Use real-looking names, amounts with currency, timestamps with time zones, and long names that wrap. No lorem ipsum, "John Doe" or round numbers everywhere.
- **Label sample data.** If a fixture stands in for live data, a visible "Sample data" banner says so.
- **A landing headline states what it does and for whom.** Lead with product UI or a live input, not a stock illustration or three feature cards.

## Layout
- **Start from the task, not from a dashboard.** Use the pattern in [PATTERNS.md](PATTERNS.md) that matches the user's decision. Metrics need a comparison and context, or they get cut.
- **Vary rhythm.** Use dense areas and quiet areas, alignment to a grid, and spacing that groups related things. Not every block should be a rounded card with the same shadow.
- **Left-align reading content.** Centre only short hero lines and empty states.

## States (the biggest tell is a demo with only the happy path)
- [ ] First use or empty, with one clear next action
- [ ] Loading, with a skeleton that matches the real layout or a named step ("Searching 14 documents")
- [ ] No results, showing the active filters and a "Clear filters" action
- [ ] Error, saying what happened, what's still saved and a retry
- [ ] Success, showing what changed and where to see it
- [ ] Stale or offline, if the data is live

## Motion
- [ ] Every animation has a job: continuity, feedback, or pointing at something that changed. See [MOTION.md](MOTION.md).
- [ ] Durations come from `lib/motion.ts`, and nothing on a hot path takes longer than ~350ms.
- [ ] It still works with reduced motion turned on.

## Accessibility
- [ ] Text contrast is ≥4.5:1 and control boundaries and focus rings are ≥3:1. The themes pass, so don't override them with lighter greys.
- [ ] The whole core flow works with the keyboard and focus is always visible.
- [ ] Every input has a label, errors are tied to their field, and status changes are announced (`role="status"`).
- [ ] The layout works at 390px wide with real text.
