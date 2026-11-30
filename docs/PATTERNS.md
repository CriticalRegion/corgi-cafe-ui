# Product UI Patterns

Pick the pattern that fits the decision your user makes most often. A single app can combine several when each part has a clear job.

| User task | Starting pattern | Useful next step |
|---|---|---|
| Triage a backlog | Queue and record inspector | Review evidence and apply one action |
| Explain a trend | Overview to evidence | Open the underlying records with filters intact |
| Complete a request | Guided form | Review, submit and retrieve a receipt |
| Select something to buy or book | Browse, compare and commit | Confirm the terms and see the result |
| Decide based on location | Synchronized map and list | Open a pin, validate conditions and act |
| Work with an AI agent | Task workspace with evidence | Inspect, approve or revise a proposed action |
| Diagnose live behaviour | Realtime status and activity | See freshness and recover from disconnects |
| Describe a dependency | Graph and inspector | Trace a path and examine a selected node |
| Get something done on a phone | Action-first mobile view | Finish the core flow with one hand |

## Queue and record inspector

Use for payment exceptions, support tickets, alerts, content moderation and incident triage. Start with a meaningful sort, such as the most urgent unresolved items, and show why each item is in the queue. Use the row or an explicit link to open a record. Give keyboard users the same action.

- Put the record ID, status, owner and most important timestamp at the top of the inspector. Group the decision evidence before secondary metadata. Use a timeline to show the events that changed the record.
- Keep table filters, sort and scroll position when viewing or closing a record. If an action removes the selected item from the current filtered queue, confirm the action and either keep its detail open or offer a clear next item. Avoid jumping to an unrelated record.
- Show an empty queue, a filter with no matches and an unavailable queue as separate states. The appropriate actions are to wait or create an item, clear filters, and retry.
- On a wide screen, a persistent panel lets the user scan other rows while inspecting the selected one. On a narrow screen, use a detail route or a full-height sheet with an obvious way back.

Salt documents the side panel and several density choices. Midday has concrete table and sheet components for finance workflows. Hyperswitch shows how payment, refund and reconciliation status is presented to an operator. [Salt side panel](https://www.saltdesignsystem.com/salt/components/side-panel/usage) · [Midday transaction sheet](https://github.com/midday-ai/midday/blob/main/apps/dashboard/src/components/sheets/transaction-sheet.tsx) · [Hyperswitch playground](https://app.hyperswitch.io/hsdemo/)

## Overview to evidence

Use for analytics, experiments, risk and performance. The top of the screen should answer the user’s decision in one sentence or one metric with context. Show a comparison period, baseline, benchmark or target when it changes the interpretation.

- Use one primary chart. Label the unit, date range, time zone where relevant, and data freshness. Keep tick labels readable and show precise values in an adjacent table or on keyboard-accessible data points.
- A chart click or a link into the source data should carry the selected period, segment and filters. Make the filtered state visible and clearable.
- Reserve colour for the data relationships the user needs to distinguish. Add labels, shape or stroke differences for severity and series. Use the same scale when comparing charts.
- Distinguish missing observations, zero and stale data. Use “data unavailable” or a qualified partial total where the source cannot support a number.

[IBM Carbon patterns](https://carbondesignsystem.com/building-blocks/core/patterns/overview/) · [Grafana public demo](https://play.grafana.org/) · [ECharts examples](https://echarts.apache.org/examples/en/index.html)

## Guided form

Use for enrolment, eligibility, verification and any request that needs reliable input. Group related fields, explain why you need unfamiliar information, and align the form order with how users can find the answers.

- Show an example next to a field if the format matters. Validate against that field, associate the error message with its input, and keep completed values on submission failure.
- For long pages, add an error summary with links to the invalid fields. For consequential submissions, show a review page and let the user change individual answers before sending.
- Display a success receipt with the item submitted, receipt number if available, next step, and any known response time. Give users a way to resume a saved draft if the implementation supports it.

[GOV.UK service patterns](https://design-system.service.gov.uk/patterns/) · [GOV.UK error summary](https://design-system.service.gov.uk/components/error-summary/)

## Browse, compare and commit

Use for shopping, bookings, resource discovery and marketplaces. Let the first view show enough metadata to narrow the results. Show the criteria people compare in the same order on each result.

- A detail view should state exactly what is available, its price or eligibility, important constraints, and whether the next step is a request, reservation or purchase.
- Preserve basket or selection state across routes. Recheck availability at the point it can change and explain the recovery path if the item becomes unavailable.
- Show order, delivery or booking changes before final confirmation. After completion, display a clear pending or confirmed result with a record that the user can reopen.

[Shopify Hydrogen](https://shopify.dev/docs/storefronts/headless/hydrogen)

## Synchronized map and list

Use when the geography changes the decision. Keep one selected item ID and derive the marker, list row, and detail panel from it. Selecting a row can reveal the location on the map. Selecting a marker highlights the row and opens the same details.

- Show scale, time or freshness, and explain meaningful layers. Keep map panning separate from a search refresh when auto-refresh could interrupt a decision. An explicit “Search this area” fits that case.
- Provide a working list with the same places, suitability and actions when the map cannot load or when the user chooses a list-first view. On phones use a list toggle or a sheet sized for the map content.
- Show location consent, denied location and unavailable location as separate states when device location is involved. Provide a manual location search.

[MapLibre examples](https://maplibre.org/maplibre-gl-js/docs/examples/) · [deck.gl MapLibre integration](https://deck.gl/docs/developer-guide/base-maps/using-with-maplibre)

## AI task workspace

Use when a model searches, reasons over inputs or proposes a change. Start from the task the app supports, such as reviewing a document or answering a question about a dataset. A threaded view is useful when follow-up is part of the job.

- Show inputs and the current step during a run. Distinguish “Searching documents”, “Draft ready” and “Awaiting approval”. If progress is indeterminate, name the step and give the user an honest wait state.
- Anchor claims to sources with titles, timestamps where relevant, and an excerpt or route the user can inspect. Keep tool errors visually distinct from the final answer.
- For actions that change data, show target, proposed change and consequences before approval. Keep pending, applied, rejected and failed states distinct. Show what was applied if a multi-step run completes only partially.
- Handle empty results, incomplete evidence, cancellation and retry. Protect the user’s input so a broken run can be resumed or started again.

[AI Elements](https://ui.shadcn.com/docs/ai-elements) · [assistant-ui](https://www.assistant-ui.com/docs)

## Realtime status and activity

Use for robotics, collaboration, incident response, live audio and telemetry. Display the event or sample time and the time the app last received an update. A connection badge describes the link. The measured state describes the equipment, room, stream or service.

- Let changing values update without shifting controls or flooding screen reader announcements. Keep a bounded history for spikes and outages.
- Model pending, accepted and confirmed separately when a command passes through a server or device. Keep the last confirmed state visible during a disconnect and label it with its age.
- Give reconnecting, permissions, stale feed and disconnected states specific recovery actions. Label replay or sample data visibly. A disconnected physical device can continue moving or operating, so show its state as unknown when there is no reliable confirmation.

[Grafana public demo](https://play.grafana.org/) · [LiveKit Components](https://docs.livekit.io/reference/components/react/)

## Graph and inspector

Use when relationships are integral to the task, such as workflows, data lineage and dependencies. Start focused on the relevant node and close neighbours. Label the direction or meaning of the edges. The inspector shows the evidence or fields behind the selected node.

Provide a searchable node list or an outline for navigation and another way to inspect dependencies without a canvas. When editing is supported, show validation and undo, and keep read-only graphs visually distinct from editable controls. [React Flow examples](https://reactflow.dev/examples)

## Action-first mobile view

Make the most frequent task reachable from the first screen. Group secondary detail below it or behind a clear link. Use text labels and allow enough space for reliable touch interaction.

Test long text, larger system text, the on-screen keyboard, the safe area and returning to a page with prior input. Give device permissions a reason and an alternative input path where the flow can support one. If a shared prototype covers mobile and desktop, define what moves into a separate page or sheet on the phone. [Expo documentation](https://docs.expo.dev/) · [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)

## Interaction states worth designing

| State | What the user needs |
|---|---|
| First use | A scoped example, import or clear starting point |
| Loading | The action the app is waiting for and a stable layout |
| No matching data | Active criteria and an easy way to change them |
| Permission required | Why access matters and how to grant it or continue |
| Error | What happened, what remains saved and what to try |
| Partial or stale data | What is trustworthy and when it was last updated |
| Success | The completed action, affected object and next step |

Use semantic controls with visible focus and keep focus in a predictable place when UI opens, closes or reports an error. Follow the keyboard model of the control you chose. [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) · [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)
