# Hackathon Design Playbook

## Pick the first interaction

Write one sentence in the design brief: “When **[person]** sees **[situation]**, they can **[action]** and get **[observable outcome]**.” Sketch the screens in that sentence. Decide what must be visible so a judge can tell the action worked.

Choose two references. Give each a specific job, such as Salt for inspecting a selected record and Carbon for form feedback. Choose one component stack that fits the repo. Record the desktop and mobile behaviour before people start building in parallel.

## Work within the time available

| Time | Plan |
|---|---|
| 2 hours | Sketch in the first 15 minutes. Give the next 60 minutes to the core flow. Spend the remaining time on integration, the visible failure state, and the rehearsal. |
| 6 hours | Agree on one flow and its data early. Bring up a working path in the first half. Use the second half for real integration, responsive states, visual polish and a demo run. |
| A weekend | Build the main flow on day one. Use the second day to handle realistic inputs, tighten the interaction, test and prepare submission assets. |

When four people are building, agree on the same screen layout, example records and action states.

| Owner | Output |
|---|---|
| Product and UI | Screen order, shared components and the initial interaction |
| Integration | Data source, stable development fixture and actions with explicit results |
| Specialist interaction | The chart, map, canvas or model workflow that makes the project distinctive |
| Integration and demo QA | Secondary states, rehearsal data, acceptance checks and demo capture |

Integrate a fixture-backed version early so contributors can see it through the same entry point. Use realistic record IDs, amounts, timestamps and units. Where a fixture stands in for live data, label it visibly. Use the same interface for real and sample data when feasible so both exercise the interaction.

## Set a visual direction

Name the job of the screen and the feeling that will help the job. For example, a specialist queue might use compact type and consistent alignment to make scanning easy. A consumer discovery flow might give images and readable comparisons more space.

Choose fonts, recognisable cues, a canvas colour, a strong text colour and a primary accent together. Keep status colours reserved for states. Use the [CSS starter](../templates/design-tokens.css) for semantic variables when the project has no established theme. Use titles, spacing, typography and alignment to group information. Give product data, diagrams and imagery space according to the decisions they support.

Keep representative data on screen while styling. Long names, multi-line errors, zero values and real timestamps reveal layout issues sooner than short placeholder text.

## The demo QA pass

| Check | What to verify |
|---|---|
| Normal entry point | Refresh the first route, open the seeded record through the interface, complete the action and see the outcome. Verify back navigation and refresh at a relevant detail route. |
| Data and fixture clarity | Use sample or live labels appropriately. Check timestamp, units, comparisons, actions, citations and results against their data source. |
| One realistic failure | Force an empty result, unavailable API or invalid input during the main flow. Confirm the UI shows the cause and recovery path and retains relevant user work. |
| Keyboard | Navigate the core flow with Tab and relevant keys. Check visible focus, any dialog focus trap and return, escape behaviour and reading order. |
| Accessibility | Check text and focus contrast, form labels, control names, announced status and text scaling. Use an automated check alongside manual review. |
| Responsive | Check the presentation desktop size and around 390 px wide. Verify smaller layouts with the actual text, tables, controls and any on-screen keyboard. |
| Structured visual output | Give charts and diagrams meaningful labels and a text or tabular route to the same key information. Ensure units, axis labels and legends remain legible during screen sharing. |
| Rehearsal | Run the same starting state twice. Check the app on the display and network the team intends to use where available. Keep a known input ready and verify any supported replay mode. |

For text, use WCAG 2.2 AA’s 4.5:1 contrast for normal-size text and 3:1 for qualifying large text. Check relevant graphical objects, boundaries and states against the appropriate non-text contrast criteria. Verify tree semantics and interaction manually as well as with automation. [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/) · [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing)

Open the demo on the user's problem, make a decision, and let the product show a result. End with evidence of the outcome on screen.
