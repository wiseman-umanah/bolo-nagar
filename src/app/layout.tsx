import type { Metadata, Viewport } from "next";
import "./globals.css";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = { metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"), twitter: { card: "summary_large_image" }, title: "Bolo Nagar · बोलो नगर", description: "An open-world pixel city where you can only get things done in Hindi, out loud." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#2b1b3a" };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
