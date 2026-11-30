import { fileURLToPath, URL } from "node:url";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const registryDir = resolve(repoRoot, "registry");

/** The Vite root is site/, so registry/ is outside the watcher. Watch it and reload the
 *  gallery when entries are added or removed, so import.meta.glob picks them up. */
function watchRegistry(): Plugin {
  return {
    name: "hack-design:watch-registry",
    configureServer(server) {
      server.watcher.add(registryDir);
      const reload = (file: string) => {
        if (!resolve(file).startsWith(registryDir)) return;
        for (const mod of server.moduleGraph.getModulesByFile(resolve(repoRoot, "site/registry.ts")) ?? []) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", reload);
      server.watcher.on("unlink", reload);
      server.watcher.on("addDir", reload);
    },
  };
}

export default defineConfig({
  root: "site",
  base: "./",
  plugins: [react(), tailwindcss(), watchRegistry()],
  resolve: { alias: { "@": repoRoot } },
  server: { fs: { allow: [repoRoot] } },
  build: { outDir: "../dist", emptyOutDir: true },
});
