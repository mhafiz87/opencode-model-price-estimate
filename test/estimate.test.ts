import { describe, expect, it } from "vitest";
import { estimateUsd, normalizeTokens } from "../src/estimate";
import {
  ageLabel,
  ESTIMATE_WIDTH,
  formatGroupHeader,
  formatRates,
  formatRow,
  formatUsd,
  localDate,
  NAME_WIDTH,
  ROW_BUDGET,
  shortModelLabel,
} from "../src/format";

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

describe("shortModelLabel", () => {
  it("strips the parent prefix", () => {
    expect(shortModelLabel("GPT-6.2 Astra")).toBe("6.2 Astra");
    expect(shortModelLabel("GPT-6 Luna")).toBe("6 Luna");
    expect(shortModelLabel("Claude Fable 5.2")).toBe("Fable 5.2");
    expect(shortModelLabel("DeepSeek V4 Pro")).toBe("V4 Pro");
    expect(shortModelLabel("deepseek-flash")).toBe("flash");
  });

  it("strips trailing numeric build tags", () => {
    expect(shortModelLabel("DeepSeek V4.1 Flash 1017")).toBe("V4.1 Flash");
  });

  it("passes unknown names through", () => {
    expect(shortModelLabel("Daybreak Blue")).toBe("Daybreak Blue");
    expect(shortModelLabel("GLM-5.3")).toBe("GLM-5.3");
  });
});

describe("formatGroupHeader", () => {
  it("shows an open chevron and no summary while expanded", () => {
    expect(formatGroupHeader("OpenAI", false, "$0.016")).toBe("▾ OpenAI");
  });

  it("shows a closed chevron with the cheapest estimate when collapsed", () => {
    expect(formatGroupHeader("OpenAI", true, "$0.016")).toBe("▸ OpenAI  from $0.016");
  });

  it("omits the summary when there is no estimate", () => {
    expect(formatGroupHeader("DeepSeek", true)).toBe("▸ DeepSeek");
  });

  it("drops the summary rather than overflow the row budget", () => {
    const huge = "$" + "9".repeat(ROW_BUDGET);
    expect(formatGroupHeader("OpenAI", true, huge)).toBe("▸ OpenAI");
  });
});

describe("formatRow", () => {
  it("lays out marker, label, estimate and rate inside the budget", () => {
    const row = formatRow({ marker: " ", label: "6.2 Astra", estimate: "$1.09", rate: "8/40" });
    expect(row).toBe("  6.2 Astra         $1.09 8/40");
    expect(row.length).toBeLessThanOrEqual(ROW_BUDGET);
  });

  it("marks the active model row", () => {
    expect(formatRow({ marker: "▸", label: "Opus 5.5", estimate: "$0.544" }).startsWith("▸ ")).toBe(true);
  });

  it("truncates long labels to the name width with an ellipsis", () => {
    const row = formatRow({ marker: " ", label: "Extremely Long Model Name", estimate: "$1.09" });
    expect(row).toContain("Extremely Long…");
    expect(row.length).toBe(2 + NAME_WIDTH + Math.max(ESTIMATE_WIDTH, "$1.09".length));
  });

  it("drops the rate tag when it would overflow the budget", () => {
    const row = formatRow({ marker: " ", label: "Sol", estimate: "$1.09", rate: "999999/10000000" });
    expect(row).not.toContain("999999");
    expect(row.length).toBeLessThanOrEqual(ROW_BUDGET);
  });

  it("keeps the widest realistic current row inside 37 columns", () => {
    // Worst case from live Nov 2026 data: DeepSeek with a long rate tag.
    const row = formatRow({ marker: " ", label: "V4.1 Flash", estimate: "$0.0062", rate: "0.15/0.6" });
    expect(row).toBe("  V4.1 Flash      $0.0062 0.15/0.6");
    expect(row.length).toBeLessThanOrEqual(ROW_BUDGET);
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
