import { describe, expect, it } from "vitest";
import { fetchPrices } from "../src/snapshot";
import { fixtureFetch } from "./fixture";

describe("fetchPrices", () => {
  it("flattens the Watchlist List Prices keyed by tier", async () => {
    const models = await fetchPrices({ fetchFn: fixtureFetch() });
    expect(Object.keys(models).sort()).toEqual(
      ["astra", "fable", "flash", "glm", "glm-flash", "haiku", "luna", "opus", "pro", "sol", "sonnet", "terra"].sort(),
    );
    expect(models.sol).toMatchObject({
      id: "gpt-9.1-sol",
      provider: "openai",
      input: 3,
      output: 14,
      cacheRead: 0,
      cacheWrite: 0,
      reasoning: 14,
    });
    expect(models.luna).toMatchObject({ id: "gpt-6-luna", providerName: "OpenAI", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 });
    expect(models.pro).toMatchObject({ id: "deepseek-v4-pro", providerName: "DeepSeek", reasoning: 1.98 });
    expect(models.glm).toMatchObject({ id: "glm-5.4", providerName: "Z.AI", input: 1.4, output: 4.4 });
    expect(models["glm-flash"]).toMatchObject({ id: "glm-5.3-flash", input: 0.15, output: 0.5, cacheRead: 0.03 });
    // Haiku fixture has no `reasoning` rate: it bills reasoning at output.
    expect(models.haiku?.reasoning).toBe(0.5);
    expect(models.haiku?.name).toBe("Claude Haiku 5.5");
  });

  it("honors provider toggles", async () => {
    const models = await fetchPrices({ fetchFn: fixtureFetch(), providers: { deepseek: false } });
    expect(Object.keys(models)).toHaveLength(10);
    expect(models.pro).toBeUndefined();
  });

  it("honors pinned watchlist overrides", async () => {
    const models = await fetchPrices({ fetchFn: fixtureFetch(), watchlist: { luna: "gpt-5.6-luna" } });
    expect(models.luna).toMatchObject({ id: "gpt-5.6-luna", input: 0.2, output: 1.2 });
  });

  it("skips a pinned id missing from the registry instead of failing", async () => {
    const models = await fetchPrices({ fetchFn: fixtureFetch(), watchlist: { sol: "gpt-7-ghost" } });
    expect(models.sol).toBeUndefined();
    expect(models.luna).toBeDefined();
  });

  it("rejects on HTTP error so the previous snapshot survives", async () => {
    const failing = (async () => new Response("nope", { status: 503 })) as typeof globalThis.fetch;
    await expect(fetchPrices({ fetchFn: failing })).rejects.toThrow("HTTP 503");
  });
});
