// The ONLY way parallel agents may install packages. Serialises `npm install` with an atomic
// mkdir lock so concurrent installs never corrupt package.json / package-lock.json.
//
//   node scripts/add-dep.ts motion-number @number-flow/react
//   node scripts/add-dep.ts @types/foo --dev
//
// Waits (retrying) up to 5 minutes for the lock; a lock older than 10 minutes is treated as stale.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const lockDir = join(root, ".npm-lock");
const WAIT_MS = 5 * 60_000;
const STALE_MS = 10 * 60_000;

const args = process.argv.slice(2);
const dev = args.includes("--dev") || args.includes("-D");
const pkgs = args.filter((a) => !a.startsWith("-"));
if (!pkgs.length) {
  console.error("usage: node scripts/add-dep.ts <pkg...> [--dev]");
  process.exit(2);
}
for (const p of pkgs) {
  // Registry package names only (optionally @version): no paths, URLs, git or tarballs.
  if (!/^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*(@[\w.^~<>=*|-]+)?$/i.test(p)) {
    console.error(`refusing "${p}": only npm registry package names are allowed`);
    process.exit(2);
  }
}

const sleep = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function acquire(): void {
  const start = Date.now();
  let announced = false;
  for (;;) {
    try {
      mkdirSync(lockDir); // atomic: fails with EEXIST if another agent holds the lock
      writeFileSync(join(lockDir, "owner.txt"), `pid ${process.pid}\n${new Date().toISOString()}\n${pkgs.join(" ")}\n`);
      return;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
    try {
      const age = Date.now() - statSync(lockDir).mtimeMs;
      if (age > STALE_MS) {
        console.log(`removing stale lock (${Math.round(age / 1000)}s old)`);
        rmSync(lockDir, { recursive: true, force: true });
        continue;
      }
    } catch {
      continue; // lock vanished between mkdir and stat: retry immediately
    }
    if (Date.now() - start > WAIT_MS) {
      console.error(`gave up after 5 minutes waiting for ${lockDir}. If no install is running, delete that folder.`);
      process.exit(1);
    }
    if (!announced) {
      console.log("another install is running; waiting for the lock…");
      announced = true;
    }
    sleep(1000 + Math.random() * 1500);
  }
}

function release(): void {
  rmSync(lockDir, { recursive: true, force: true });
}

acquire();
let status = 1;
try {
  process.on("SIGINT", () => {
    release();
    process.exit(130);
  });
  const npmArgs = ["install", ...(dev ? ["--save-dev"] : []), "--no-audit", "--no-fund", ...pkgs];
  console.log(`npm ${npmArgs.join(" ")}`);
  const res = spawnSync("npm", npmArgs, { cwd: root, stdio: "inherit", shell: process.platform === "win32" });
  status = res.status ?? 1;
} finally {
  release();
}
process.exit(status);
