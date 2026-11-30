# Paste this into a hackathon project's AGENTS.md or CLAUDE.md

```markdown
## UI: use Hack Design
Build the UI from our design registry instead of writing components from scratch. You choose the theme,
entries and motion that suit this product; the registry makes them arrive complete and checks the result.
- Get it once (private repo): `gh repo clone CriticalRegion/Hack-Design .design -- --depth 1 && npm --prefix .design ci`
  and add `.design/` to .gitignore. Read `.design/AGENTS.md`.
- Find entries: `npm --prefix .design run find -- <what you need>`.
- Add them: `npm --prefix .design run use -- . <entry...>` (new project: add `--init --theme <name>`).
  Read each entry's `meta.json` and `demo.tsx` in `.design/registry/` before adapting it to real data.
- Check the running page: `npm --prefix .design run audit -- http://localhost:5173/`, fix every problem,
  then look at the screenshots in `.audit/`. Run `.design/docs/UNSLOP.md` before the demo.
```
