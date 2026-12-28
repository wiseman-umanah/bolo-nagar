/** Messages from the story to the city engine. */
export interface Signals {
  ride: { place: string; by: "auto" | "boat" }; cowMoves: undefined; newDay: undefined; built: { id: string }; caughtOver: { forgiven: boolean; jailed: boolean }; taxi: { on: boolean }; arrive: undefined; skipArrival: undefined; endArrival: undefined; showFare: undefined; horn: undefined; vehicle: undefined; bigNight: undefined;
}
type Handler<K extends keyof Signals> = (data: Signals[K]) => void;
const handlers: { [K in keyof Signals]?: Set<Handler<K>> } = {};
export function on<K extends keyof Signals>(name: K, fn: Handler<K>): () => void {
  const set = ((handlers[name] as Set<Handler<K>> | undefined) ?? new Set()) as Set<Handler<K>>; (handlers as Record<string, unknown>)[name] = set; set.add(fn);
  return () => { set.delete(fn); };
}
export function emit<K extends keyof Signals>(name: K, ...[data]: Signals[K] extends undefined ? [] : [Signals[K]]) { (handlers[name] as Set<Handler<K>> | undefined)?.forEach((fn) => fn(data as Signals[K])); }
