import { describe, expect, it } from "vitest";
import { isCollapsed, nextCompact, parseCompactArg, resolveCompact, toggleAll, toggleOne } from "../src/layout";

describe("isCollapsed", () => {
  it("defaults to expanded", () => {
    expect(isCollapsed({}, "openai")).toBe(false);
    expect(isCollapsed({ anthropic: false }, "anthropic")).toBe(false);
    expect(isCollapsed({ deepseek: true }, "deepseek")).toBe(true);
  });
});

describe("toggleOne", () => {
  it("flips one group and leaves the others untouched", () => {
    const next = toggleOne({ openai: true, anthropic: false }, "deepseek");
    expect(next).toEqual({ openai: true, anthropic: false, deepseek: true });
  });

  it("toggles a group twice back to expanded", () => {
    const once = toggleOne({}, "openai");
    expect(toggleOne(once, "openai")).toEqual({ openai: false });
  });
});

describe("toggleAll", () => {
  const providers = ["openai", "anthropic", "deepseek"];

  it("collapses all when any group is expanded", () => {
    expect(toggleAll({ openai: true }, providers)).toEqual({ openai: true, anthropic: true, deepseek: true });
  });

  it("expands all when every group is collapsed", () => {
    expect(toggleAll({ openai: true, anthropic: true, deepseek: true }, providers)).toEqual({
      openai: false,
      anthropic: false,
      deepseek: false,
    });
  });
});

describe("resolveCompact", () => {
  it("defaults off, follows the cli.json option, and prefers the persisted override", () => {
    expect(resolveCompact(undefined, undefined)).toBe(false);
    expect(resolveCompact(true, undefined)).toBe(true);
    expect(resolveCompact(false, undefined)).toBe(false);
    expect(resolveCompact(true, false)).toBe(false);
    expect(resolveCompact(false, true)).toBe(true);
  });

  it("nextCompact flips the resolved state", () => {
    expect(nextCompact(false)).toBe(true);
    expect(nextCompact(true)).toBe(false);
  });
});

describe("parseCompactArg", () => {
  it("accepts on/off case- and whitespace-insensitively", () => {
    expect(parseCompactArg("on")).toBe(true);
    expect(parseCompactArg(" OFF ")).toBe(false);
    expect(parseCompactArg("On")).toBe(true);
  });

  it("treats missing or junk arguments as toggle", () => {
    expect(parseCompactArg(undefined)).toBeUndefined();
    expect(parseCompactArg("")).toBeUndefined();
    expect(parseCompactArg("banana")).toBeUndefined();
  });
});
