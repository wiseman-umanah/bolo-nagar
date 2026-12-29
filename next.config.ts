import type { NextConfig } from "next";
// Static export: `next build` writes the whole game to out/, which Cloudflare Pages serves.
// The /api/* endpoints live in functions/api/ as Pages Functions.
const config: NextConfig = { reactStrictMode: true, poweredByHeader: false, output: "export" };
export default config;
