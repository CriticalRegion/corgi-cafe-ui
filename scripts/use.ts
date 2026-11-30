// Copy Hack Design into a project: the entries you name, everything they `require`, the shared tokens,
// all six themes and the exact npm packages they need (types included). The project's agent decides the
// look; this only makes the chosen pieces arrive complete and working.
//   npm run use -- <project> <entry...>              add entries to an existing Tailwind v4 project
//   npm run use -- <project> --init [--theme <name>] [--dark] [entries...]   start a new Vite + React project
//   flags: --force (overwrite files you changed)  --no-install (print the npm command instead)  --dry
// Plain `node`, no dependencies.
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HD = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const has = (f: string) => args.includes(`--${f}`);
const flag = (f: string) => { const i = args.indexOf(`--${f}`); return i >= 0 ? args[i + 1] : undefined; };
const positional = args.filter((a, i) => !a.startsWith("--") && !(args[i - 1] === "--theme"));
const [projectArg, ...wanted] = positional;
if (!projectArg) {
  console.log("usage: npm run use -- <project> [entry...] [--init] [--theme <name>] [--dark] [--force] [--no-install] [--dry]\nFind entries with: npm run find -- <what you need>");
  process.exit(1);
}
const project = resolve(process.env.INIT_CWD ?? process.cwd(), projectArg);   // npm --prefix runs scripts inside the design repo
const dry = has("dry"), force = has("force");
const themes = readdirSync(join(HD, "themes")).filter((f) => f.endsWith(".css")).map((f) => f.replace(/\.css$/, ""));
const theme = flag("theme") ?? "neutral";
if (!themes.includes(theme)) { console.error(`Unknown theme "${theme}". Themes: ${themes.join(", ")}`); process.exit(1); }

// slug -> category, and each entry's meta
const cat: Record<string, string> = {};
for (const c of readdirSync(join(HD, "registry"), { withFileTypes: true }).filter((d) => d.isDirectory()))
  for (const s of readdirSync(join(HD, "registry", c.name))) cat[s] = c.name;
const resolveId = (x: string) => (x.includes("/") ? x : cat[x] ? `${cat[x]}/${x}` : null);

const hdPkg = JSON.parse(readFileSync(join(HD, "package.json"), "utf8"));
const versions: Record<string, string> = { ...hdPkg.dependencies, ...hdPkg.devDependencies };
const written: string[] = [], kept: string[] = [];
const put = (from: string, to: string) => {
  if (existsSync(to) && !force && readFileSync(to, "utf8") !== readFileSync(from, "utf8")) return kept.push(to);
  written.push(to);
  if (!dry) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
};
const write = (to: string, text: string) => {
  if (existsSync(to) && !force) return kept.push(to);
  written.push(to);
  if (!dry) { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); }
};

// --init: a minimal Vite + React + Tailwind v4 project with the tokens wired up and no design choices made
const fontsFor = (t: string) => (readFileSync(join(HD, "themes", `${t}.css`), "utf8").match(/Fonts:\s*npm i ([^\n]+)/)?.[1] ?? "").trim().split(/\s+/).filter((p) => p.startsWith("@fontsource"));
if (has("init")) {
  const pkgPath = join(project, "package.json");
  if (!existsSync(pkgPath)) write(pkgPath, JSON.stringify({ name: project.split(/[\\/]/).pop()!.toLowerCase().replace(/[^a-z0-9-]/g, "-"), private: true, version: "0.1.0", type: "module",
    scripts: { dev: "vite", build: "tsc --noEmit -p tsconfig.json && vite build", typecheck: "tsc --noEmit -p tsconfig.json", preview: "vite preview" } }, null, 2) + "\n");
  write(join(project, "vite.config.ts"), `import { fileURLToPath, URL } from "node:url";\nimport react from "@vitejs/plugin-react";\nimport tailwindcss from "@tailwindcss/vite";\nimport { defineConfig } from "vite";\n\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },\n});\n`);
  write(join(project, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2023", lib: ["ES2023", "DOM", "DOM.Iterable"], module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noUnusedLocals: true, noUnusedParameters: true, isolatedModules: true, allowImportingTsExtensions: true, verbatimModuleSyntax: true, skipLibCheck: true, noEmit: true, types: ["vite/client", "node"], paths: { "@/*": ["./src/*"] } }, include: ["src", "vite.config.ts"] }, null, 2) + "\n");
  write(join(project, "index.html"), `<!doctype html>\n<html lang="en" data-theme="${theme}"${has("dark") ? ' class="dark"' : ""}>\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>App</title>\n  </head>\n  <body class="bg-background text-foreground antialiased">\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`);
  write(join(project, "src/index.css"), `@import "./styles/globals.css";\n/* One theme. All six are in ./styles/themes; switch here and in index.html (data-theme). */\n@import "./styles/themes/${theme}.css";\n${fontsFor(theme).map((f) => `@import "${f}";`).join("\n")}\n`);
  write(join(project, "src/main.tsx"), `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport "./index.css";\nimport { App } from "./App";\n\ncreateRoot(document.getElementById("root")!).render(\n  <StrictMode>\n    <App />\n  </StrictMode>,\n);\n`);
  write(join(project, "src/App.tsx"), `export function App() {\n  return <main className="mx-auto max-w-3xl p-8 font-sans">Start here. Find entries with \`npm run find\` in Hack Design, add them with \`npm run use\`.</main>;\n}\n`);
  write(join(project, ".gitignore"), "node_modules\ndist\n.audit\n");
}

const src = existsSync(join(project, "src")) || has("init") ? join(project, "src") : project;
// shared pieces every entry imports, and all themes so the project's agent can choose or switch
put(join(HD, "styles/globals.css"), join(src, "styles/globals.css"));
for (const t of themes) put(join(HD, "themes", `${t}.css`), join(src, "styles/themes", `${t}.css`));
put(join(HD, "lib/utils.ts"), join(src, "lib/utils.ts"));
put(join(HD, "lib/motion.ts"), join(src, "lib/motion.ts"));

// entries, with their requires, resolved transitively
const deps = new Set<string>(["react", "react-dom", "clsx", "tailwind-merge"]);
const done: string[] = [], queue = [...wanted];
while (queue.length) {
  const raw = queue.shift()!, id = resolveId(raw);
  if (!id) { console.error(`✗ No entry "${raw}". Search with: npm run find -- ${raw}`); process.exit(1); }
  if (done.includes(id)) continue;
  done.push(id);
  const dir = join(HD, "registry", id), meta = JSON.parse(readFileSync(join(dir, "meta.json"), "utf8"));
  for (const d of meta.dependencies ?? []) deps.add(d);
  for (const r of meta.requires ?? []) queue.push(r);
  for (const f of readdirSync(dir)) if (f !== "demo.tsx" && f !== "meta.json") put(join(dir, f), join(src, "registry", id, f));
}
if (has("init")) for (const p of ["vite", "@vitejs/plugin-react", "tailwindcss", "@tailwindcss/vite", "typescript", "@types/react", "@types/react-dom", "@types/node", ...fontsFor(theme)]) deps.add(p);
for (const d of [...deps]) if (versions[`@types/${d}`]) deps.add(`@types/${d}`);   // packages without their own types (d3-*)

const projPkgPath = join(project, "package.json");
const projPkg = existsSync(projPkgPath) ? JSON.parse(readFileSync(projPkgPath, "utf8")) : {};
const present = new Set([...Object.keys(projPkg.dependencies ?? {}), ...Object.keys(projPkg.devDependencies ?? {})]);
const isDev = (p: string) => p.startsWith("@types/") || ["vite", "@vitejs/plugin-react", "tailwindcss", "@tailwindcss/vite", "typescript"].includes(p);
const missing = [...deps].filter((d) => !present.has(d)).sort();
const spec = (p: string) => (versions[p] ? `${p}@${versions[p]}` : p);
const runtime = missing.filter((p) => !isDev(p)).map(spec), dev = missing.filter(isDev).map(spec);

console.log(`${dry ? "Would copy" : "Copied"} ${written.length} files into ${src}${done.length ? `, ${done.length} entries: ${done.join(", ")}` : ""}.`);
if (kept.length) console.log(`Kept ${kept.length} files you changed (use --force to overwrite): ${kept.map((k) => k.slice(project.length + 1)).join(", ")}`);
const cmds = [runtime.length && ["install", ...runtime], dev.length && ["install", "-D", ...dev]].filter(Boolean) as string[][];
if (!cmds.length) console.log("All npm packages are already installed.");
for (const c of cmds) {
  if (dry || has("no-install")) console.log(`Run in the project: npm ${c.join(" ")}`);
  else { const cmd = `npm ${c.map((x) => (/^[\w@./^~:=-]+$/.test(x) ? x : JSON.stringify(x))).join(" ")} --no-audit --no-fund`; console.log(cmd); execSync(cmd, { cwd: project, stdio: "inherit" }); }
}
if (done.length) console.log(`\nBefore you use them, read each entry's meta.json (avoidWhen, states, a11y, notes) and its demo for the API:\n${done.map((id) => `  ${join(HD, "registry", id, "demo.tsx")}`).join("\n")}`);
console.log(`\nWhen the page runs, check it: npm run audit -- <url>   (from ${HD})`);
