import { describe, expect, it } from "vitest";
import { TIERS } from "../src/tiers";
import { resolveCurrentModel, type RawModel } from "../src/resolve";
import { fixture } from "./fixture";

type ProviderEntry = { models?: Record<string, RawModel> };

const modelsFor = (provider: string): Record<string, RawModel> =>
  (fixture as unknown as Record<string, ProviderEntry>)[provider]?.models ?? {};

const resolved = (): Record<string, string | undefined> =>
  Object.fromEntries(TIERS.map((t) => [t.tier, resolveCurrentModel(t, modelsFor(t.provider))]));

describe("resolveCurrentModel", () => {
  it("resolves all twelve tiers", () => {
    expect(resolved()).toEqual({
      astra: "gpt-6.2-astra",
      sol: "gpt-9.1-sol",
      terra: "gpt-6.1-terra",
      luna: "gpt-6-luna",
      fable: "claude-fable-5-2",
      opus: "claude-opus-5-5",
      sonnet: "claude-sonnet-5-5",
      haiku: "claude-haiku-5-5",
      pro: "deepseek-v4-pro",
      flash: "deepseek-flash",
      glm: "glm-5.4",
      "glm-flash": "glm-5.3-flash",
    });
  });

  it("excludes limited-access specialty variants even when newer", () => {
    const sol = resolveCurrentModel(TIERS.find((t) => t.tier === "sol")!, modelsFor("openai"));
    expect(sol).not.toContain("healthcare");
    expect(resolveCurrentModel(TIERS.find((t) => t.tier === "astra")!, modelsFor("openai"))).toBe("gpt-6.2-astra");
    expect(resolved()["glm-flash"]).not.toMatch(/flashx/);
  });

  it("excludes deprecated generations", () => {
    expect(resolved().flash).toBe("deepseek-flash");
    expect(resolved().opus).not.toBe("claude-opus-4-5");
    expect(resolved()["glm-flash"]).not.toBe("glm-4.5-flash");
  });

  it("excludes dated snapshots, keeping the alias", () => {
    const haiku = resolveCurrentModel(TIERS.find((t) => t.tier === "haiku")!, modelsFor("anthropic"));
    expect(haiku).not.toMatch(/-\d{8}$/);
    expect(resolved().glm).not.toMatch(/-\d{8}$/);
  });

  it("breaks release-date ties on version", () => {
    // gpt-9-sol and gpt-9.1-sol share 2026-12-01.
    expect(resolved().sol).toBe("gpt-9.1-sol");
  });
});
