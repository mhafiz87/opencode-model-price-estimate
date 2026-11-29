import type { Tier } from "./tiers";

/** Loose shape of a models.dev model entry (only fields we read). */
export interface RawModel {
  name?: string;
  release_date?: string;
  status?: string;
  cost?: {
    input?: number;
    output?: number;
    cache_read?: number;
    cache_write?: number;
    reasoning?: number;
  };
}

/** List Price in USD per million tokens, flattened from models.dev `cost`. */
export interface ModelPrice {
  provider: string;
  /** Provider display name as published by models.dev, e.g. "OpenAI". */
  providerName: string;
  tier: string;
  id: string;
  name: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  /** Reasoning tokens bill at their own rate where the vendor has one, else at output. */
  reasoning: number;
}

const versionKey = (id: string): readonly number[] =>
  (id.match(/\d+(?:\.\d+)*/g) ?? []).flatMap((group) => group.split(".").map(Number));

const compareVersions = (left: readonly number[], right: readonly number[]): number => {
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
};

interface Candidate {
  id: string;
  releaseDate: string;
  version: readonly number[];
}

/**
 * Resolve a Tier to its Current Model id: the newest non-deprecated model whose
 * id fully matches the Tier pattern. Ties on release date break on version,
 * then on shorter id (aliases beat dated snapshots).
 */
export function resolveCurrentModel(tier: Tier, models: Readonly<Record<string, RawModel>>): string | undefined {
  let best: Candidate | undefined;
  for (const [id, model] of Object.entries(models)) {
    if (!tier.pattern.test(id)) continue;
    if (model.status === "deprecated") continue;
    const candidate: Candidate = { id, releaseDate: model.release_date ?? "", version: versionKey(id) };
    if (!best) best = candidate;
    else if (candidate.releaseDate > best.releaseDate) best = candidate;
    else if (
      candidate.releaseDate === best.releaseDate &&
      compareVersions(candidate.version, best.version) > 0
    )
      best = candidate;
    else if (
      candidate.releaseDate === best.releaseDate &&
      compareVersions(candidate.version, best.version) === 0 &&
      candidate.id.length < best.id.length
    )
      best = candidate;
  }
  return best?.id;
}

/** Turn a raw models.dev entry into flattened List Prices, or undefined when it carries none. */
export function priceOf(
  provider: string,
  providerName: string,
  tier: string,
  id: string,
  model: RawModel,
): ModelPrice | undefined {
  const cost = model.cost;
  if (!cost || cost.input === undefined || cost.output === undefined) return undefined;
  return {
    provider,
    providerName,
    tier,
    id,
    name: model.name ?? id,
    input: cost.input,
    output: cost.output,
    cacheRead: cost.cache_read ?? 0,
    cacheWrite: cost.cache_write ?? 0,
    reasoning: cost.reasoning ?? cost.output,
  };
}
