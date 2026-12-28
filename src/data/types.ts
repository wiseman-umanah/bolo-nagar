/** [Hindi, how to say it, meaning] */
export type Line = [string, string, string];
export type Kid = "m" | "f";
/** "Hindi|how to say it|meaning". Words that change with the player's gender come as a pair. */
export type RawWord = string | { m: string; f: string };
export interface Word { hi: string; roman: string; gloss: string }
export interface Learned extends Word { n: number }

export interface Win {
  money?: number; cost?: number; note?: string;
  item?: string; gives?: string; hunt?: "ball" | "buffalo";
  fast?: boolean; cowMoves?: boolean; finish?: boolean;
  ride?: { place: string; by?: "auto" | "boat" };
}
export interface Beat {
  id: string; say: Line; words: RawWord[]; english: string | { m: string; f: string };
  after?: string | string[]; needs?: string[]; skip?: string; win?: Win;
  haggle?: { full: number; good: number; great: number };
}
export interface Person { name: string; x: number; y: number; side?: string; hello: Line; tryLine?: Line; beats: Beat[] }
export interface Task { text: string; key: string; npc: string; after?: string | string[] }
export interface DayPlan { beats: Record<string, Beat[]>; tasks: Task[]; sides: { text: string; npc: string }[]; cowBack: boolean }

export const parseWord = (raw: RawWord, kid: Kid): Word => { const [hi, roman, gloss = ""] = (typeof raw === "string" ? raw : raw[kid]).split("|"); return { hi, roman, gloss }; };
