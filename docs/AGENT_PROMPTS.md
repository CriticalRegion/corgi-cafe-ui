# Coding Agent Prompts

Use these prompts with the team’s current agent. Include the project’s [design brief](../templates/DESIGN_BRIEF.md), two relevant [references](REFERENCES.md), and a path to the current app when there is one.

## Choose a design direction

```text
Read our design brief and inspect the app’s entry point, routes, UI conventions and data model. Identify the one user task we need to demonstrate. Describe what the user sees and does through to the resulting screen.

Recommend a screen pattern and one component system that fits the existing stack. Use each supplied reference for a concrete interaction, layout or visual treatment. Cite its source and describe what we can adapt. Propose an original visual direction, including type, spacing, colour, density and any imagery that has a job to do.

Describe desktop and phone behaviour. Include the success state and the most plausible empty, waiting, denied or failed state. Prioritise the work for our deadline. Keep the output concise enough for parallel builders to use.
```

## Implement the core flow

```text
Implement the design brief in the existing project. Start from its normal entry point and inspect related components, routes and tests before editing. Use the existing theme and components wherever they fit. Add shared components when multiple screens need the same behaviour.

Make the main interaction work end to end. Use the existing data layer or representative demo fixtures with a visible sample label. Connect controls to real in-app behaviour, preserve user input after recoverable errors, and show visible feedback at each step. Follow the brief for empty, loading, failure and completion states. Make the styling original with specific typography, spacing, surfaces and a reserved accent.

Use semantic controls, accessible names, visible focus and keyboard behaviour appropriate to each control. Adapt screens to phones with content still readable and usable. Check the ordinary entry route, a representative outcome, one recovery case, and desktop and narrow layouts. Report what you changed and what you verified.
```

## Review and fix the result

```text
Review the implemented design against our brief while running the app. Walk through the main task with the intended example data. Verify that the user can identify the starting action, make the decision, understand the progress and see the result.

Test one realistic recovery state and inspect what happens to existing input or selection. Check the core flow by keyboard, check contrast and inspect the relevant desktop and narrow layouts. Verify that numbers, timestamps, links and outputs have the right units and provenance. Confirm that demo, pending and live states are distinguishable where applicable.

Fix issues that impede the core flow or weaken the demo. Keep changes inside the current design and architecture. When you finish, give the exact route, fixture or inputs used, the paths you changed and any checks still outstanding.
```

For several builders, include the shared route, data shape, status values and layout contract in every build prompt. Put final design decisions in the project brief so they travel with the code.
