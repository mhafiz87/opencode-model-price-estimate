/** Trimmed fixture mirroring the real models.dev api.json shape (Nov 2026), including the
 * traps: newer limited-access variants, deprecated generations, and dated snapshots. */
export const fixture = {
  openai: {
    id: "openai",
    name: "OpenAI",
    models: {
      "gpt-6-astra": {
        name: "GPT-6 Astra",
        release_date: "2026-09-04",
        cost: { input: 10, output: 50, cache_read: 1, cache_write: 12.5 },
      },
      "gpt-6.2-astra": {
        name: "GPT-6.2 Astra",
        release_date: "2026-11-17",
        cost: { input: 8, output: 40, cache_read: 0.4, cache_write: 10 },
      },
      // Trap: limited-access variant NEWER than the real gpt-6.2-astra.
      "gpt-6.2-astra-healthcare": {
        name: "GPT-6.2 Astra Healthcare",
        release_date: "2026-11-24",
        cost: { input: 8, output: 40, cache_read: 0.4, cache_write: 10 },
      },
      "gpt-6-sol": {
        name: "GPT-6 Sol",
        release_date: "2026-09-22",
        cost: { input: 2, output: 10, cache_read: 0.2, cache_write: 2.5 },
      },
      "gpt-6.1-sol": {
        name: "GPT-6.1 Sol",
        release_date: "2026-09-29",
        cost: { input: 2, output: 10, cache_read: 0.1, cache_write: 2.5 },
      },
      "gpt-6.2-sol": {
        name: "GPT-6.2 Sol",
        release_date: "2026-11-17",
        cost: { input: 2, output: 10, cache_read: 0.1, cache_write: 2.5 },
      },
      // Trap: same price, newer date, must never win over gpt-6.2-sol.
      "gpt-6.2-sol-healthcare": {
        name: "GPT-6.2 Sol Healthcare",
        release_date: "2026-11-24",
        cost: { input: 2, output: 10, cache_read: 0.1, cache_write: 2.5 },
      },
      "gpt-5.6-sol": {
        name: "GPT-5.6 Sol",
        release_date: "2026-07-09",
        cost: { input: 4, output: 20, cache_read: 0.4, cache_write: 5 },
      },
      "gpt-6.1-terra": {
        name: "GPT-6.1 Terra",
        release_date: "2026-10-26",
        cost: { input: 1, output: 5, cache_read: 0.05, cache_write: 1.25 },
      },
      "gpt-5.6-terra": {
        name: "GPT-5.6 Terra",
        release_date: "2026-07-09",
        cost: { input: 2, output: 12, cache_read: 0.2, cache_write: 2.5 },
      },
      "gpt-6-luna": {
        name: "GPT-6 Luna",
        release_date: "2026-09-22",
        cost: { input: 0.1, output: 0.5, cache_read: 0.01, cache_write: 0.125 },
      },
      "gpt-5.6-luna": {
        name: "GPT-5.6 Luna",
        release_date: "2026-07-09",
        cost: { input: 0.2, output: 1.2, cache_read: 0.02, cache_write: 0.25 },
      },
      "gpt-daybreak-blue-latest": {
        name: "Daybreak Blue",
        release_date: "2026-08-07",
        cost: { input: 4, output: 20 },
      },
      // Trap: same release date, two versions — the tie must break on version.
      "gpt-9-sol": { name: "GPT-9 Sol", release_date: "2026-12-01", cost: { input: 3, output: 15 } },
      "gpt-9.1-sol": { name: "GPT-9.1 Sol", release_date: "2026-12-01", cost: { input: 3, output: 14 } },
      "gpt-image-2": { name: "gpt-image-2", release_date: "2026-04-21" },
    },
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    models: {
      "claude-fable-5": { name: "Claude Fable 5", release_date: "2026-06-07", cost: { input: 10, output: 50, cache_read: 1, cache_write: 12.5 } },
      "claude-fable-5-2": { name: "Claude Fable 5.2", release_date: "2026-11-09", cost: { input: 8, output: 40, cache_read: 0.2, cache_write: 10 } },
      "claude-opus-4-5": { name: "Claude Opus 4.5 (latest)", release_date: "2025-11-24", status: "deprecated", cost: { input: 5, output: 25 } },
      "claude-opus-4-5-20251101": { name: "Claude Opus 4.5", release_date: "2025-11-24", status: "deprecated", cost: { input: 5, output: 25 } },
      "claude-opus-4-8": { name: "Claude Opus 4.8", release_date: "2026-05-28", cost: { input: 5, output: 25, cache_read: 0.5, cache_write: 6.25 } },
      "claude-opus-5": { name: "Claude Opus 5", release_date: "2026-07-24", cost: { input: 5, output: 25, cache_read: 0.5, cache_write: 6.25 } },
      "claude-opus-5-5": { name: "Claude Opus 5.5", release_date: "2026-09-22", cost: { input: 4, output: 20, cache_read: 0.2, cache_write: 5 } },
      "claude-sonnet-5": { name: "Claude Sonnet 5", release_date: "2026-06-29", cost: { input: 2, output: 10, cache_read: 0.2, cache_write: 2.5 } },
      "claude-sonnet-5-5": { name: "Claude Sonnet 5.5", release_date: "2026-09-28", cost: { input: 2, output: 10, cache_read: 0.1, cache_write: 2.5 } },
      "claude-haiku-4-5": { name: "Claude Haiku 4.5 (latest)", release_date: "2025-10-15", cost: { input: 1, output: 5, cache_read: 0.1, cache_write: 1.25 } },
      // Trap: dated snapshot duplicating the alias above.
      "claude-haiku-4-5-20251001": { name: "Claude Haiku 4.5", release_date: "2025-10-15", cost: { input: 1, output: 5, cache_read: 0.1, cache_write: 1.25 } },
      "claude-haiku-5-5": {
        name: "Claude Haiku 5.5",
        release_date: "2026-10-07",
        cost: { input: 0.1, output: 0.5, cache_read: 0.01, cache_write: 0.125, tiers: [{ input: 0.5, output: 2.5, tier: { type: "context", size: 100000 } }] },
      },
    },
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    models: {
      "deepseek-v4-pro": { name: "DeepSeek V4 Pro", release_date: "2026-08-13", cost: { input: 0.66, output: 1.98, reasoning: 1.98, cache_read: 0.022 } },
      // Trap: id carries no version; display name is "DeepSeek V4.1 Flash 1017".
      "deepseek-flash": { name: "DeepSeek V4.1 Flash 1017", release_date: "2026-10-17", cost: { input: 0.15, output: 0.6, reasoning: 0.6, cache_read: 0.003 } },
      "deepseek-v4-flash": { name: "DeepSeek V4 Flash", release_date: "2026-10-17", status: "deprecated", cost: { input: 0.15, output: 0.6, reasoning: 0.6, cache_read: 0.003 } },
      // Trap: newer-experimental variant name must never match.
      "deepseek-v4-flash-vision-exp": { name: "DeepSeek V4 Flash Vision Exp", release_date: "2026-10-17", status: "deprecated", cost: { input: 0.15, output: 0.6 } },
    },
  },
  zai: {
    id: "zai",
    name: "Z.AI",
    models: {
      "glm-4.6": { name: "GLM-4.6", release_date: "2025-09-30", cost: { input: 0.6, output: 2.2, cache_read: 0.11, cache_write: 0 } },
      "glm-5.3": { name: "GLM-5.3", release_date: "2026-08-14", cost: { input: 1.4, output: 4.4, cache_read: 0.26, cache_write: 0 } },
      "glm-5.4": { name: "GLM-5.4", release_date: "2026-11-23", cost: { input: 1.4, output: 4.4, cache_read: 0.26, cache_write: 0 } },
      // Trap: dated snapshot duplicating the alias above.
      "glm-5.4-20261123": { name: "GLM-5.4", release_date: "2026-11-23", cost: { input: 1.4, output: 4.4, cache_read: 0.26, cache_write: 0 } },
      // Trap: vision release, its version must never match the text tiers.
      "glm-5v-turbo": { name: "GLM-5V-Turbo", release_date: "2026-04-01", cost: { input: 1.2, output: 4, cache_read: 0.24 } },
      // Trap: paid FlashX variants NEWER than the real glm-5.3-flash.
      "glm-5.3-flash": { name: "GLM-5.3-Flash", release_date: "2026-08-26", cost: { input: 0.15, output: 0.5, cache_read: 0.03, cache_write: 0 } },
      "glm-5.3-flashx": { name: "GLM-5.3-FlashX", release_date: "2026-09-18", cost: { input: 0.37, output: 1.25, cache_read: 0.075, cache_write: 0 } },
      "glm-5.3-flashx-legal": { name: "GLM-5.3-FlashX-Legal", release_date: "2026-11-02", cost: { input: 0.37, output: 1.25, cache_read: 0.075, cache_write: 0 } },
      "glm-4.5-flash": { name: "GLM-4.5-Flash", release_date: "2025-07-28", status: "deprecated", cost: { input: 0, output: 0 } },
    },
  },
} as const;

export function fixtureFetch(): typeof globalThis.fetch {
  return (async () =>
    new Response(JSON.stringify(fixture), { status: 200, headers: { "content-type": "application/json" } })) as typeof globalThis.fetch;
}
