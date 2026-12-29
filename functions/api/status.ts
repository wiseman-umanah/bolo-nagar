import { configureEnv, type Env } from "../../src/server/runtime";
import { isConfigured } from "../../src/server/sarvam";

export const onRequestGet = (ctx: { env?: Env }) => {
  configureEnv(ctx.env);
  return Response.json({ ready: isConfigured() });
};
