// One server for Replit: the product at /app/ and the component gallery at /site/, on one port.
//   npm run dev     -> http://0.0.0.0:$PORT (5000 by default; Replit maps it to the webview)
//   npm run build   -> dist/ (static: dist/index.html redirects to dist/app/, gallery in dist/site/)
// The original gallery-only config (vite.config.ts, port 5173) still backs `npm run gallery`
// and the shot/audit scripts.
import { fileURLToPath, URL } from "node:url";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT ?? 5000);
const server = { host: "0.0.0.0", port, strictPort: true, allowedHosts: true as const };

export default defineConfig({
  root,
  base: "/",
  appType: "mpa",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": root } },
  server: { ...server, fs: { allow: [root] } },
  preview: server,
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(root, "index.html"),
        app: resolve(root, "app/index.html"),
        gallery: resolve(root, "site/index.html"),
      },
    },
  },
});
