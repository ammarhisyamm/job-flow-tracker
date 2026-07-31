// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, componentTagger (dev-only),
//     VITE_* env injection, @ path alias, React/TanStack dedupe, error logger plugins,
//     and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { nitro } from "nitro/vite";

// This app is deployed on Vercel, not Cloudflare Workers. The Lovable config
// adds the Cloudflare Vite plugin during builds by default, so it's disabled
// here. Nitro is Vercel's supported server adapter for TanStack Start: it
// detects Vercel during the build and emits the required functions output.
export default defineConfig({
  cloudflare: false,
  plugins: [nitro()],
});
