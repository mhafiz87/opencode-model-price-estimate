/**
 * Tracked Tiers: the named model families whose prices the sidebar shows.
 * Order here is the sidebar row order.
 *
 * `pattern` is fully anchored against a model's models.dev id. Anchoring is
 * load-bearing: it excludes dated snapshots (`claude-haiku-4-5-20251001`) and
 * specialty variants (`gpt-6.2-sol-healthcare`, `deepseek-v4-flash-vision-exp`,
 * `glm-5.3-flashx-legal`) from ever resolving as a Current Model.
 */
export interface Tier {
  /** models.dev provider key. */
  readonly provider: string;
  /** Tracked Tier name, also the key in a Price Snapshot. */
  readonly tier: string;
  /** Fully anchored pattern against a models.dev model id. */
  readonly pattern: RegExp;
}

const gpt = (tier: string): RegExp => new RegExp(`^gpt-\\d+(?:\\.\\d+)?-${tier}$`);
const claude = (tier: string): RegExp => new RegExp(`^claude-${tier}-\\d+(?:-\\d+)?$`);
const deepseek = (tier: string): RegExp => new RegExp(`^deepseek-(?:v\\d+(?:\\.\\d+)?)?-?${tier}$`);
const glm = (suffix: string): RegExp => new RegExp(`^glm-\\d+(?:\\.\\d+)?${suffix ? `-${suffix}` : ""}$`);

export const TIERS: readonly Tier[] = [
  { provider: "openai", tier: "astra", pattern: gpt("astra") },
  { provider: "openai", tier: "sol", pattern: gpt("sol") },
  { provider: "openai", tier: "terra", pattern: gpt("terra") },
  { provider: "openai", tier: "luna", pattern: gpt("luna") },
  { provider: "anthropic", tier: "fable", pattern: claude("fable") },
  { provider: "anthropic", tier: "opus", pattern: claude("opus") },
  { provider: "anthropic", tier: "sonnet", pattern: claude("sonnet") },
  { provider: "anthropic", tier: "haiku", pattern: claude("haiku") },
  { provider: "deepseek", tier: "pro", pattern: deepseek("pro") },
  { provider: "deepseek", tier: "flash", pattern: deepseek("flash") },
  { provider: "zai", tier: "glm", pattern: glm("") },
  { provider: "zai", tier: "glm-flash", pattern: glm("flash") },
];

export const PROVIDERS = ["openai", "anthropic", "deepseek", "zai"] as const;
