import { fileURLToPath } from "node:url";
import vinext from "vinext";
import { defineConfig } from "vite";
import hostingConfig from "./.openai/hosting.json";
import { sites } from "./app/sites-vite-plugin";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// Standalone Cloudflare hosting (Workers Builds, which sets WORKERS_CI=1).
// Outside Workers Builds (ChatGPT Sites, local dev) the placeholder database is
// used exactly as before, so both hosts build this code. CLOUDFLARE_D1_DATABASE_ID
// overrides the database in either case.
const CLOUDFLARE_D1_DATABASE_ID = "ef91d10c-01f2-4d84-be02-dd0f13ebd1af";
const cloudflareD1DatabaseId =
  process.env.CLOUDFLARE_D1_DATABASE_ID?.trim() ||
  (process.env.WORKERS_CI === "1" ? CLOUDFLARE_D1_DATABASE_ID : undefined);
const cloudflareD1DatabaseName =
  process.env.CLOUDFLARE_D1_DATABASE_NAME?.trim() || "aj-climate-controls-db";
// The Worker name sets the workers.dev address (aj-climate-controls.<subdomain>.workers.dev)
// and must match the Worker connected in Workers Builds.
const CLOUDFLARE_WORKER_NAME = "aj-climate-controls";
const isWorkersBuild = process.env.WORKERS_CI === "1";

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

const localBindingConfig = {
  // Keep the public workers.dev address on for every Workers Builds deploy.
  ...(isWorkersBuild
    ? { name: CLOUDFLARE_WORKER_NAME, workers_dev: true, preview_urls: false }
    : {}),
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: cloudflareD1DatabaseId
            ? cloudflareD1DatabaseName
            : "site-creator-d1",
          database_id:
            cloudflareD1DatabaseId || SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
          migrations_dir: fileURLToPath(new URL("./drizzle", import.meta.url)),
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    server: {
      host: "0.0.0.0",
      allowedHosts: ["terminal.local"],
      ...(isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : {}),
    },
    plugins: [
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        config: localBindingConfig,
      }),
    ],
  };
});
