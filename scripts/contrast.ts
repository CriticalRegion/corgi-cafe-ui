// Prints a WCAG contrast report for every theme in themes/. Exit code 1 on any failure.
// Usage: npm run contrast            (failures only)
//        npm run contrast -- --all   (every pair)
import { fileURLToPath } from "node:url";
import { checkTheme, listThemes, REQUIRED_TOKENS } from "./lib/themes.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const showAll = process.argv.includes("--all");
let failures = 0;

for (const theme of listThemes(root)) {
  for (const mode of ["light", "dark"] as const) {
    const missing = REQUIRED_TOKENS.filter((t) => !theme.tokens[mode][t]);
    if (missing.length) {
      failures += missing.length;
      console.log(`✗ ${theme.id}/${mode} missing tokens: ${missing.join(", ")}`);
    }
  }
  const results = checkTheme(theme);
  for (const r of results) {
    if (!r.pass) failures++;
    if (showAll || !r.pass) {
      const ratio = r.ratio === null ? "n/a (non-hex)" : r.ratio.toFixed(2);
      console.log(`${r.pass ? "✓" : "✗"} ${theme.id}/${r.mode}  ${r.fg} on ${r.bg}  ${ratio} (min ${r.min}, ${r.why})`);
    }
  }
  const passed = results.filter((r) => r.pass).length;
  console.log(`${theme.id}: ${passed}/${results.length} pairs pass`);
}

if (failures) {
  console.log(`\n${failures} contrast or token problem(s).`);
  process.exit(1);
}
console.log("\nAll themes pass.");
