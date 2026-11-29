import type { ModelPrice } from "./resolve";

/** A session's Token Breakdown, normalized from OpenCode's `Session.Info.tokens`. */
export interface TokenBreakdown {
  input: number;
  output: number;
  reasoning: number;
  cacheRead: number;
  cacheWrite: number;
}

export const zeroTokens = (): TokenBreakdown => ({
  input: 0,
  output: 0,
  reasoning: 0,
  cacheRead: 0,
  cacheWrite: 0,
});

const num = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) ? value : 0);

/** Accepts OpenCode's `TokenUsage.Info` ({ input, output, reasoning, cache: { read, write } }) defensively. */
export function normalizeTokens(raw: unknown): TokenBreakdown {
  if (!raw || typeof raw !== "object") return zeroTokens();
  const record = raw as Record<string, unknown>;
  const cache = (record.cache && typeof record.cache === "object" ? record.cache : {}) as Record<string, unknown>;
  return {
    input: num(record.input),
    output: num(record.output),
    reasoning: num(record.reasoning),
    cacheRead: num(cache.read),
    cacheWrite: num(cache.write),
  };
}

/**
 * Session Estimate in USD: the hypothetical cost of a session's Token Breakdown
 * at a model's List Prices (short-context rates only, see ADR 0002).
 * List Prices are per million tokens.
 */
export function estimateUsd(
  tokens: TokenBreakdown,
  price: Pick<ModelPrice, "input" | "output" | "cacheRead" | "cacheWrite" | "reasoning">,
): number {
  return (
    (tokens.input * price.input +
      tokens.cacheRead * price.cacheRead +
      tokens.cacheWrite * price.cacheWrite +
      tokens.reasoning * price.reasoning +
      tokens.output * price.output) /
    1_000_000
  );
}
