/** Adaptive-precision USD: 2 decimals from $1 up, 3 significant digits below, exponent for dust. */
export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  if (value < 0) return `-${formatUsd(-value)}`;
  if (value === 0) return "$0.00";
  if (value >= 1) return `$${value.toFixed(2)}`;
  if (value >= 0.001) return `$${String(Number(value.toPrecision(3)))}`;
  return `$${value.toExponential(1)}`;
}

/** Compact "USD/1M in/out" rate tag for a sidebar row, e.g. `2/10` or `0.1/0.5`. */
export function formatRates(input: number, output: number): string {
  return `${String(input)}/${String(output)}`;
}

/** Columns of sidebar content a plugin claim gets (host sidebar is 42: 2+2 container padding + 1 slot padding). */
export const ROW_BUDGET = 37;
/** Name column width; longer Display Labels truncate with an ellipsis. */
export const NAME_WIDTH = 15;
/** Estimate column minimum width (right-aligned). */
export const ESTIMATE_WIDTH = 8;

const PARENT_PREFIX = /^(?:gpt|claude|deepseek)[\s-]+/i;
const BUILD_TAG = /\s\d{3,}$/;

/**
 * Display Label: the models.dev model name with its parent prefix (`GPT-`,
 * `Claude `, `DeepSeek `) and any trailing numeric build tag (` 1017`) removed:
 * "DeepSeek V4.1 Flash 1017" -> "V4.1 Flash". Unknown prefixes pass through.
 */
export function shortModelLabel(name: string): string {
  return name.replace(PARENT_PREFIX, "").replace(BUILD_TAG, "").trim();
}

export interface RowInput {
  /** Single-char marker column, e.g. "▸" or " ". */
  marker: string;
  label: string;
  estimate: string;
  /** Optional rate tag, appended only when it fits ROW_BUDGET. */
  rate?: string;
  budget?: number;
  nameWidth?: number;
}

/** One sidebar row within the column budget; the rate tag is the first thing dropped. */
export function formatRow({
  marker,
  label,
  estimate,
  rate,
  budget = ROW_BUDGET,
  nameWidth = NAME_WIDTH,
}: RowInput): string {
  const name = label.length > nameWidth ? `${label.slice(0, nameWidth - 1)}…` : label;
  const base = `${marker} ${name.padEnd(nameWidth)}${estimate.padStart(ESTIMATE_WIDTH)}`;
  if (rate && `${base} ${rate}`.length <= budget) return `${base} ${rate}`;
  return base;
}

/**
 * Provider group header row: chevron + provider name; a collapsed group carries
 * its cheapest Session Estimate so the summary stays inside the column budget.
 */
export function formatGroupHeader(providerName: string, collapsed: boolean, cheapest?: string): string {
  const line = `${collapsed ? "▸" : "▾"} ${providerName}`;
  if (collapsed && cheapest) {
    const summary = `${line}  from ${cheapest}`;
    if (summary.length <= ROW_BUDGET) return summary;
  }
  return line;
}

/** Local calendar date as YYYY-MM-DD. */
export function localDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Human age of a fetched snapshot: `45m`, `7h`, `3d`. */
export function ageLabel(fetchedAt: number, now: number = Date.now()): string {
  const minutes = Math.round((now - fetchedAt) / 60_000);
  if (minutes < 60) return `${Math.max(minutes, 0)}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}
