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
