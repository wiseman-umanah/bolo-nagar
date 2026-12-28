// Packs the game into one HTML file that opens without a server: npm run preview -- out.html
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("../", import.meta.url).pathname;
const { outputFiles } = await build({ entryPoints: [root + "scripts/preview-entry.tsx"], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic", alias: { "@": root + "src" }, define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_TEST": '"0"' }, loader: { ".css": "empty" } });
const css = readFileSync(root + "src/app/globals.css", "utf8").replace(/url\((\/fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(root + "public" + f).toString("base64")})`);
const js = outputFiles[0].text.replace(/<\/script/g, "<\\/script");
writeFileSync(process.argv[2] ?? "preview.html", `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bolo Nagar</title><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
