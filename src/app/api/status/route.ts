import { isConfigured } from "@/server/sarvam";
export const dynamic = "force-dynamic";
export const GET = () => Response.json({ ready: isConfigured() });
