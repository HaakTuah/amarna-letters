/** Browser setup holds provider keys apart from the settings and saves. */
import { AnthropicId, type ProviderSetting, type SeatChoices } from "@amarna/llm";
import { choicesOf, type GameSettings } from "./settings.ts";

export interface PageKeys {
  key: string;
  others: Record<string, string>;
}

/** Only one row may identify a key. The built-in provider has its own field. */
export function uniqueProviderId(rows: readonly ProviderSetting[], id: string): boolean {
  return id.trim() !== "" && id !== AnthropicId && rows.filter((p) => p.id === id).length === 1;
}

/** Keep a key across an edit only if both the provider and its destination stayed the same. */
export function retainedKeys(held: Record<string, string>, before: readonly ProviderSetting[], after: readonly ProviderSetting[]): Record<string, string> {
  const same = after.filter(({ id, baseUrl }) =>
    Object.hasOwn(held, id) && uniqueProviderId(before, id) && uniqueProviderId(after, id) &&
    before.some((p) => p.id === id && p.baseUrl === baseUrl),
  );
  return Object.fromEntries(same.map(({ id }) => [id, held[id]] as const));
}

/** Starting and continuing use only the keys for the seats in this game. A local model can have an empty key. */
export function keysForGame(page: PageKeys, current: readonly ProviderSetting[], seats: Pick<SeatChoices, "providers" | "providersInUse">): Record<string, string> {
  const others = retainedKeys(page.others, current, seats.providers);
  const keyFor = (id: string) => id === AnthropicId ? page.key : Object.hasOwn(others, id) ? others[id] : "";
  return Object.fromEntries(seats.providersInUse.map((id) => [id, keyFor(id)] as const));
}

export const MissingKey = "This setup uses Claude models: enter your Anthropic API key above, or choose Free.";

/** A rejected start's key hint lasts only while the current setup still needs that key. */
export function setupNotice(problem: string | null, settings: GameSettings, key: string): string | null {
  if (problem !== MissingKey) return problem;
  if (settings.simulateApi || key.trim() !== "") return null;
  return choicesOf(settings).providersInUse.includes(AnthropicId) ? problem : null;
}
