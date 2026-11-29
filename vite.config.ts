import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";

// Strict CSP for production builds only (Vite dev needs inline scripts for HMR).
// GitHub Pages cannot send headers, so the policy is a <meta> tag.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "connect-src 'self' https://login.microsoftonline.com https://graph.microsoft.com https://cloudflareinsights.com",
  "frame-src https://login.microsoftonline.com",
  "img-src 'self' data:",
  "style-src 'self'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://login.microsoftonline.com",
].join("; ");

// Cloudflare Web Analytics: counts page visits only, no cookies. Added only when GitHub Actions builds
// Simsen/IntuneScope itself, so local builds, tests and forks never report.
const CF_BEACON =
  process.env.GITHUB_REPOSITORY === "Simsen/IntuneScope"
    ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "35ebab9f25614131bb20be05379e7839"}'></script>`
    : "";

const csp = (): Plugin => ({
  name: "csp-meta",
  apply: "build",
  transformIndexHtml: (html) =>
    html
      .replace("<!--CSP-->", `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`)
      .replace("</body>", `${CF_BEACON}</body>`),
});

export default defineConfig({
  plugins: [react(), csp()],
  // "/" for a custom domain; "/<repo>/" for https://<user>.github.io/<repo>/ (set by the deploy workflow).
  base: process.env.VITE_BASE_PATH || "/",
  build: { target: "es2022", sourcemap: false },
  test: { environment: "node" },
});
