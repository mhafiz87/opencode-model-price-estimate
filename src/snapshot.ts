import { TIERS, type Tier } from "./tiers";
import { priceOf, resolveCurrentModel, type ModelPrice, type RawModel } from "./resolve";

export type { ModelPrice } from "./resolve";

export const MODELS_DEV_URL = "https://models.dev/api.json";

/** One day's List Prices for the Watchlist, plus when it was fetched. Kept in durable storage. */
export interface PriceSnapshot {
  /** Epoch ms of the last successful fetch. */
  fetchedAt: number | null;
  /** Local calendar date (YYYY-MM-DD) of the last successful fetch. */
  fetchedDate: string | null;
  /** Last fetch failure message, if any. The previous models survive. */
  error: string | null;
  /** Keyed by Tracked Tier name. */
  models: Record<string, ModelPrice>;
}

export const emptySnapshot = (): PriceSnapshot => ({
  fetchedAt: null,
  fetchedDate: null,
  error: null,
  models: {},
});

export interface FetchPricesOptions {
  fetchFn?: typeof globalThis.fetch;
  url?: string;
  /** Provider key -> enabled; absent keys are enabled. */
  providers?: Readonly<Record<string, boolean>>;
  /** Tracked Tier -> pinned model id, overriding Current Model resolution. */
  watchlist?: Readonly<Record<string, string>>;
  tiers?: readonly Tier[];
}

/**
 * Fetch models.dev and flatten the Watchlist's List Prices, keyed by tier.
 * Tiers without a Current Model or without prices are omitted. Rejects on
 * network or shape failure so the caller can keep the previous snapshot.
 */
export async function fetchPrices(options: FetchPricesOptions = {}): Promise<Record<string, ModelPrice>> {
  const doFetch = options.fetchFn ?? globalThis.fetch;
  const response = await doFetch(options.url ?? MODELS_DEV_URL);
  if (!response.ok) throw new Error(`models.dev returned HTTP ${response.status}`);
  const data = (await response.json()) as Readonly<
    Record<string, { name?: string; models?: Record<string, RawModel> }>
  >;
  if (!data || typeof data !== "object") throw new Error("models.dev returned an unexpected shape");

  const models: Record<string, ModelPrice> = {};
  for (const tier of options.tiers ?? TIERS) {
    if (options.providers?.[tier.provider] === false) continue;
    const provider = data[tier.provider];
    const providerModels = provider?.models;
    if (!providerModels) continue;
    const providerName = typeof provider?.name === "string" && provider.name.length > 0 ? provider.name : tier.provider;
    const id = options.watchlist?.[tier.tier] ?? resolveCurrentModel(tier, providerModels);
    if (!id) continue;
    const raw = providerModels[id];
    if (!raw) continue;
    const price = priceOf(tier.provider, providerName, tier.tier, id, raw);
    if (price) models[tier.tier] = price;
  }
  return models;
}
