# Motion guidelines

The animation entries live in `registry/motion`, `registry/text` and `registry/backgrounds`. Filter the gallery by kind **animation**. Every entry's `meta.json` notes say when its motion earns its place.

## When motion earns its place
| Job | Example entries | Budget |
|---|---|---|
| **Continuity:** show where something came from or went | shared-layout expand, FLIP filter grid, reorder list, sheet and drawer | 200-400ms spring |
| **Feedback:** confirm an action happened | morphing button states, checkmark draw, press scale, toast | 90-220ms |
| **Change:** draw the eye to a value that updated | number ticker, marker highlight, last-updated pulse | 200-500ms, once |
| **Wait:** make waiting legible | text shimmer, skeletons, streaming text | Loops only while it's actually waiting |
| **Brand moment:** one per landing page | text reveal, beams, particles, globe, marquee | Hero only, `tone: expressive` |

If a motion fits none of these jobs, delete it.

## Tokens
Use `lib/motion.ts` (`duration`, `ease`, `spring`, `distance`) in Motion, and `ease-standard`, `ease-emphasized`, `ease-exit` and `duration-(--duration-base)` in Tailwind.

- **Enter:** `ease.emphasized` or `spring.smooth`, with a 4-16px offset, never 100px.
- **Exit:** faster than the enter (`duration.fast`, `ease.exit`).
- **Springs:** pass `visualDuration` together with `bounce` (Motion 14). Use `spring.playful` only for consumer or celebratory moments.
- **Stagger:** 30-60ms per item, capped at roughly the first 8 items.

## Rules
- Animate only `transform` and `opacity` (plus `layout` through Motion). Don't animate width, height or top on lists.
- Respect reduced motion. In Motion, use `useReducedMotionConfig()` (it follows the gallery toggle and `MotionConfig`). In CSS, use `motion-reduce:` or `motion-safe:`. `styles/globals.css` also has a global kill switch. Canvas and WebGL backgrounds render a still frame and pause when they're off-screen.
- Don't block input. Content is usable during an entrance, and route transitions never delay navigation by more than about 300ms.
- Loops stop when there's nothing to wait for.

## When the registry has nothing for the job
[ANIMATION_SOURCES.md](ANIMATION_SOURCES.md) lists animation libraries, component collections, Lottie and Rive runtimes, shader and mobile libraries, agent skills for web motion, asset banks and references, each with its licence and whether this registry may copy it, plus a shortlist of entries to harvest next.
