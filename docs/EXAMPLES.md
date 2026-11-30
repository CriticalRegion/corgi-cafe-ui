# Worked Examples

Use these as starting briefs. The names, records and values below are illustrative fixtures.

## Settlement Countdown · payment operations

An analyst must decide which unsettled batch needs attention before the next cut-off. Open directly to the exception queue with a time reference such as “All times UTC” and a conspicuous “Simulation” label. Show the cut-off on a horizontal timeline and sort the queue by time remaining.

- Seed a batch due in 12 minutes, an already overdue batch and a healthy one. Give the approaching batch a documented settlement dependency that the analyst can inspect.
- Select the approaching batch. Its persistent inspector shows the expected settlement, last confirmation, event history and who can act. Let the analyst assign or acknowledge the exception in the simulator. Keep an event in the visible audit trail.
- Show a stale provider update and preserve the last confirmed state. If an action fails, keep the selected batch, explain the result and offer a retry.
- Use a focusable table as the primary input. Align amounts and countdowns, show timestamp and status text, and give the timeline a textual alternative. Salt informs the inspector, Hyperswitch and Midday inform records, and ECharts can render the time ranges.

[Queue and record inspector](PATTERNS.md#queue-and-record-inspector) · [References](REFERENCES.md#open-products-with-useful-screens)

## Evidence Review · AI tools and research

A researcher needs to resolve two contradictory claims in a source pack. Open into a document workspace with a short question and a preloaded sample document set.

- Run the review and show named stages for retrieval and synthesis. Show a proposed finding beside selectable evidence cards.
- Selecting a citation opens the exact source passage and highlights the line that supports or conflicts with the finding. Include source title and, if available, section or page.
- Give the researcher a visible decision to accept the finding, mark it as disputed or request another pass. The output shows which citations survived review.
- Seed a query with incomplete evidence and return a qualified result. Preserve the query and source selection for another run.

[AI task workspace](PATTERNS.md#ai-task-workspace) · [AI component references](REFERENCES.md#data-diagrams-maps-and-ai)

## Heat Relief Finder · maps and civic services

A visitor needs a free indoor place that is open now and accessible from their current area. Start with a searchable area and a list of nearby places paired with a map.

- Add filters for open now, step-free access and drinking water. Show the filter and opening-time basis. Selecting a place highlights its map marker and opens access details and source freshness.
- Offer a list-first view and manual postcode search. If device location is denied, keep the manual search available.
- Seed one venue with old opening data and show “Hours unverified” with a source link or contact if the fixture supports it. Keep that distinction visible in its result card and details.
- Use one map layer for the core task. Show basemap attribution and pair meaningful marker colour with a label or symbol.

[Synchronized map and list](PATTERNS.md#synchronized-map-and-list)

## Lab Equipment Booking · education and public services

A student needs a slot on a piece of equipment after satisfying the training requirement. Open on upcoming availability with the main restrictions visible.

- Choose the equipment and time, answer the eligibility questions, and review the request. Show which details were entered, where the equipment is and whether staff approval is needed.
- On confirmation, show a request ID and the status “Pending approval” or “Confirmed”, according to the fixture.
- Seed an invalid training ID and an already-booked slot. Keep the earlier answers visible when the student corrects the ID or picks a different time.

[Guided form](PATTERNS.md#guided-form) · [GOV.UK service patterns](https://design-system.service.gov.uk/patterns/)

## Surplus Exchange · retail and marketplaces

A small venue wants to reserve supplies from a local donor based on pickup time and quantity. Open on browse with the available quantity, pickup window and location visible on each result.

- Open an item, compare pickup constraints, select a quantity and review the reservation. Show when the donor needs to confirm and when the hold expires.
- Seed inventory that changes just before confirmation. If the selected quantity is unavailable, display the updated quantity and preserve the rest of the reservation.
- On a phone, keep the quantity editable and the booking action reachable without obscuring details. Separate a donation request from its approval state.

[Browse, compare and commit](PATTERNS.md#browse-compare-and-commit)

## Device Monitor · robotics and realtime

An operator needs to tell whether a sensing run is still healthy. Open on the last confirmed device state, update age, a short telemetry trace and the event log.

- Seed a stream that reports fresh measurements and then stops sending updates. Mark values stale after the prototype’s configured interval. Keep the last confirmed time and show the missing updates in the trace or log.
- Demonstrate an action against a replay fixture. Show pending, accepted and confirmed states separately. When confirmation is missing, show that the device state is uncertain.
- Provide a “Replay data” label, one action for recovery, and visible reconnection feedback. Keep controls visually stable while readings change.

[Realtime status and activity](PATTERNS.md#realtime-status-and-activity)

## Deploy Review · developer tools

A maintainer needs to review a failed deploy and decide whether to retry. Open on the project’s deployments with status, commit, environment and age.

- Select the failed deployment. Show the execution timeline, focused log excerpt, and the precise target environment for retry.
- Provide line links and a searchable log. A failed retry keeps the record selected and shows the request outcome. Demonstrate with a sample deployment and labelled replay logs.
- If dependency relationships are central to the story, show the affected steps in an optional graph with a list view.

[Queue and record inspector](PATTERNS.md#queue-and-record-inspector) · [Graph and inspector](PATTERNS.md#graph-and-inspector)
