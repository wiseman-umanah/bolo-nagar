import { isConfigured } from "./sarvam";
import { configureEnv, type Env } from "./runtime";

/* Shared wrapper: checks each request, limits abuse, and turns errors into clear messages. */
const LIMIT = 50; // requests per minute, per visitor, per server instance
const visits = new Map<string, number[]>();
function tooMany(ip: string) { const now = Date.now(), recent = (visits.get(ip) ?? []).filter((t) => now - t < 60_000); recent.push(now); if (visits.size > 5000) visits.clear(); visits.set(ip, recent); return recent.length > LIMIT; }
function fromAnotherSite(req: Request) { const origin = req.headers.get("origin"); if (!origin) return false; try { return new URL(origin).host !== req.headers.get("host"); } catch { return true; } }

export class BadInput extends Error {}
export function cleanText(value: unknown, max: number, label: string): string {
  if (typeof value !== "string" || !value.trim()) throw new BadInput(`${label} is missing.`);
  if (value.length > max) throw new BadInput(`${label} is too long (${max} characters at most).`);
  return value.trim();
}
const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Pages Functions call this with their context; it reads the request and stores env for the Sarvam module. */
export interface PagesContext { request: Request; env?: Env }
export function endpoint(handler: (body: Record<string, unknown>) => Promise<unknown>, maxBytes = 20_000) {
  return async (ctx: PagesContext) => {
    configureEnv(ctx.env);
    const req = ctx.request;
    if (fromAnotherSite(req)) return fail(403, "Not allowed.");
    if (!isConfigured()) return fail(503, "Sarvam isn't connected.");
    if (tooMany((req.headers.get("x-forwarded-for") ?? "local").split(",")[0])) return fail(429, "Everyone needs a breather. Try again in a minute.");
    try {
      const raw = await req.text(); if (raw.length > maxBytes) return fail(413, "That's too long.");
      let body: unknown; try { body = JSON.parse(raw); } catch { throw new BadInput("Bad request."); } if (!body || typeof body !== "object") throw new BadInput("Bad request.");
      return Response.json(await handler(body as Record<string, unknown>));
    } catch (error) {
      if (error instanceof BadInput) return fail(400, error.message);
      const status = (error as { statusCode?: number })?.statusCode; console.error("[sarvam]", status ?? "", (error as Error)?.message);
      if (status === 402) return fail(402, "The Sarvam credits have run out."); if (status === 401 || status === 403) return fail(502, "Sarvam rejected the API key."); if (status === 429) return fail(429, "Sarvam is busy. Try again in a moment.");
      return fail(502, "Sarvam didn't answer. Try again.");
    }
  };
}
