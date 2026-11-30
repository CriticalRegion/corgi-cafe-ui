# Sources

Candidate open-source libraries to harvest from. Licences were checked with
`gh api repos/<owner>/<repo>/license` on 2026-11-29. **Re-check before you copy**: licences change, and
the licence of the exact files you take is what counts (some repos mix free and Pro code).

For animation specifically (engines, Lottie and Rive, shaders, native mobile, asset banks), see the wider
[ANIMATION_SOURCES.md](ANIMATION_SOURCES.md).

Legend for "may copy?":
- **yes**: vendor the code with attribution (`source.kind` "copied" or "adapted").
- **yes, NC**: MIT+Commons-Clause. Allowed for this personal, never-sold registry with attribution;
  the code may not be sold as-is. Record `license: "MIT+Commons-Clause"`.
- **verify**: no machine-readable licence found. Read the repo or site licence first; if you cannot find
  an allow-listed licence that covers the exact code, treat it as **no**.
- **no**: paid, Pro or unlicensed. Link it as `source.kind: "inspired"` and write original code.

| Source | Repo / URL | Licence | May copy? | Best for |
| --- | --- | --- | --- | --- |
| shadcn/ui | github.com/shadcn-ui/ui | MIT | yes | Base primitives (button, input, select, dialog, sheet, table, tabs, sidebar), blocks (login, dashboard), charts on Recharts |
| Origin UI | github.com/origin-space/originui | MIT | yes | Hundreds of polished input, select, slider, table, timeline, stepper variants on shadcn tokens |
| coss.com ui (Origin UI's successor) | coss.com/ui | verify | verify | Same team as Origin UI on Base UI; check the repo licence before copying |
| Magic UI (free) | github.com/magicuidesign/magicui | MIT | yes | Marketing motion: marquee, animated beam, number ticker, bento grid, shimmer button, dock. Magic UI **Pro** is paid: no |
| motion-primitives | github.com/ibelick/motion-primitives | MIT | yes | Tasteful Motion building blocks: text effect, morphing dialog, animated group, in-view, sliding number, toolbar dynamic |
| Animate UI | github.com/imskyleen/animate-ui | MIT+Commons-Clause | yes, NC | Animated Radix primitives (tabs, accordion, tooltip), text effects, animated icons, backgrounds |
| React Bits | github.com/DavidHDev/react-bits | MIT+Commons-Clause | yes, NC | Text animations (split, blur, shiny, decrypted), backgrounds (aurora, grid, particles), cursor and scroll effects. Take the TS + Tailwind variants |
| Aceternity UI (free tier) | ui.aceternity.com | verify (no public repo) | verify | Hero effects, spotlight, cards, sticky scroll. Aceternity **Pro** templates/blocks are paid: no. Free components: only copy if the site licence page allows it; otherwise inspired |
| Kokonut UI | github.com/kokonut-labs/kokonutui | MIT | yes | AI-flavoured inputs, action search bar, cards, buttons with personality |
| Cult UI | github.com/nolly-studio/cult-ui | MIT | yes | Dynamic island, texture buttons, expandable cards, popovers with motion. Its paid Pro blocks: no |
| Eldora UI | github.com/karthikmudunuri/eldoraui | MIT | yes | Animated text, marquee, hero sections, landing-page sections |
| Animata | github.com/codse/animata | MIT | yes | Big library of small hand-made animations: text, cards, lists, backgrounds, widgets |
| Uiverse.io | github.com/uiverse-io/galaxy | MIT | yes | Thousands of community CSS buttons, loaders, toggles, checkboxes. Port CSS to Tailwind tokens; quality varies wildly, pick carefully |
| HyperUI | github.com/markmead/hyperui | MIT | yes | Plain Tailwind marketing and application sections (no JS). Good for block structure |
| Preline UI | github.com/htmlstreamofficial/preline | MIT + "Fair Use" dual licence | verify | Huge set of Tailwind sections and components. MIT text is present; read the Fair Use terms. Preline Pro: no |
| Tremor | github.com/tremorlabs/tremor | Apache-2.0 | yes | Dashboard charts, KPI cards, bar lists, trackers, spark charts (Recharts) |
| Park UI | github.com/chakra-ui/park-ui | MIT | yes | Styled Ark UI components; good date picker, color picker, tags input, splitter |
| Ark UI | github.com/chakra-ui/ark | MIT | yes | Headless state machines for complex widgets (date picker, pin input, tree view) when Radix lacks one |
| Untitled UI React | github.com/untitleduico/react | MIT | yes | Clean app UI and marketing sections (React Aria). The Figma kit and PRO components are paid: no |
| ReUI | github.com/keenthemes/reui | MIT | yes | Data grid, kanban, sortable, timeline, file upload, filters on shadcn |
| Smooth UI | github.com/educlopez/smoothui | MIT | yes | Small, polished Motion interactions: expandable cards, animated inputs, notifications |
| Skiper UI | skiper-ui.com | verify (no licensed repo found) | no unless verified | Showcase-style motion components; many are Pro. Treat as inspired |
| 21st.dev community | 21st.dev, github.com/serafimcloud/21st (platform, MIT) | per component | verify | Community component index; every component has its own author and licence. Copy only when that component's source repo has an allow-listed licence |
| motion.dev examples | github.com/motiondivision/motion, motion.dev/examples | MIT (library) | yes for free examples | Canonical Motion patterns: layout animations, scroll-linked, AnimatePresence, reorder. Motion+ examples and premium components: no |
| Sonner | github.com/emilkowalski/sonner | MIT | yes | Toasts (stacking, swipe). Usually install the package rather than vendor it |
| Vaul | github.com/emilkowalski/vaul | MIT | yes | Mobile drawer with drag to dismiss |
| cmdk | github.com/pacocoursey/cmdk | MIT | yes | Command palette primitive (already installed) |
| NumberFlow | github.com/barvian/number-flow | MIT | yes | Animated number transitions for prices, counters, stats |
| Kibo UI | github.com/haydenbleasel/kibo | MIT | yes | Gantt, kanban, calendar, code block, dropzone, color picker on shadcn |
| Dice UI | github.com/sadmann7/diceui | MIT | yes | Sortable, combobox, tags input, mention, data-table pieces |
| UI Layouts | github.com/ui-layouts/uilayouts | MIT | yes | Motion-heavy layouts: image galleries, carousels, scroll sections |
| Tailark | github.com/tailark/blocks | MIT | yes | Marketing blocks on shadcn: hero, features, pricing, testimonials, footer |
| Launch UI | github.com/launch-ui/launch-ui | MIT | yes | Landing-page sections on shadcn with tasteful defaults |
| Recharts | github.com/recharts/recharts | MIT | yes (as a dependency) | Chart engine behind shadcn charts and Tremor |

Never copy from: Tailwind Plus / Tailwind UI, Aceternity Pro, Magic UI Pro, Motion+ (motion.dev premium),
shadcnblocks premium, Cult UI Pro, Preline Pro, Untitled UI PRO, any ThemeForest/Envato item, or any repo
with no licence file. Those are `inspired` at most: link, describe the idea, write it from scratch.
