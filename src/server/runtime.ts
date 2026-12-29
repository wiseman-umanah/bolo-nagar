/* Cloudflare Pages Functions get secrets in context.env, not process.env.
   Each endpoint stores them here before calling the Sarvam module. */
export interface Env {
  SARVAM_API_KEY?: string;
  SARVAM_BASE_URL?: string;
  NANI_VOICE?: string;
}
let env: Env = {};
export const configureEnv = (e: Env | undefined) => { env = e ?? {}; };
export const envVar = (name: keyof Env) => env[name];
