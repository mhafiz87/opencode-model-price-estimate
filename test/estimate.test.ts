import { describe, expect, it } from "vitest";
import { estimateUsd, normalizeTokens } from "../src/estimate";
import { ageLabel, formatRates, formatUsd, localDate } from "../src/format";

describe("normalizeTokens", () => {
  it("normalizes OpenCode's TokenUsage.Info", () => {
    expect(
      normalizeTokens({ input: 100, output: 20, reasoning: 5, cache: { read: 9000, write: 300 } }),
    ).toEqual({ input: 100, output: 20, reasoning: 5, cacheRead: 9000, cacheWrite: 300 });
  });

  it("tolerates junk", () => {
    expect(normalizeTokens(undefined)).toEqual({ input: 0, output: 0, reasoning: 0, cacheRead: 0, cacheWrite: 0 });
    expect(normalizeTokens({ input: "x", cache: null }).input).toBe(0);
  });
});

describe("estimateUsd", () => {
  const sol = { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, reasoning: 10 };

  it("prices a cache-heavy agent session across every token category", () => {
    const tokens = normalizeTokens({
      input: 1_000,
      output: 2_000,
      reasoning: 1_000,
      cache: { read: 500_000, write: 50_000 },
    });
    // (1000*2 + 500000*0.1 + 50000*2.5 + 1000*10 + 2000*10) / 1e6
    expect(estimateUsd(tokens, sol)).toBeCloseTo(0.207, 10);
  });

  it("is $0.00 on an empty session", () => {
    expect(estimateUsd(normalizeTokens(undefined), sol)).toBe(0);
  });
});

describe("formatUsd", () => {
  it("uses adaptive precision", () => {
    expect(formatUsd(0)).toBe("$0.00");
    expect(formatUsd(1.2)).toBe("$1.20");
    expect(formatUsd(207)).toBe("$207.00");
    expect(formatUsd(0.207)).toBe("$0.207");
    expect(formatUsd(0.04166)).toBe("$0.0417");
    expect(formatUsd(0.0021)).toBe("$0.0021");
    expect(formatUsd(0.0000012)).toBe("$1.2e-6");
    expect(formatUsd(null)).toBe("—");
    expect(formatUsd(-0.5)).toBe("-$0.5");
  });
});

describe("formatRates", () => {
  it("renders compact in/out tags", () => {
    expect(formatRates(2, 10)).toBe("2/10");
    expect(formatRates(0.1, 0.5)).toBe("0.1/0.5");
  });
});

describe("localDate + ageLabel", () => {
  it("formats the local calendar date", () => {
    expect(localDate(new Date(2026, 10, 30))).toBe("2026-11-30");
  });

  it("labels snapshot age", () => {
    const now = Date.now();
    expect(ageLabel(now - 45 * 60_000, now)).toBe("45m");
    expect(ageLabel(now - 7 * 3_600_000, now)).toBe("7h");
    expect(ageLabel(now - 3 * 86_400_000, now)).toBe("3d");
  });
});
