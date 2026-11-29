import { TIERS } from "../src/tiers.ts";
import { fetchPrices } from "../src/snapshot.ts";
import { estimateUsd, normalizeTokens } from "../src/estimate.ts";
import { formatRates, formatRow, formatUsd, shortModelLabel } from "../src/format.ts";

const models = await fetchPrices();
const tokens = normalizeTokens({
  input: 12_000,
  output: 3_000,
  reasoning: 2_000,
  cache: { read: 480_000, write: 60_000 },
});

console.log("session $0.31");
let lastProvider = "";
for (const tier of TIERS) {
  const price = models[tier.tier];
  if (!price) continue;
  if (price.provider !== lastProvider) {
    if (lastProvider) console.log("");
    console.log(price.providerName);
    lastProvider = price.provider;
  }
  const line = formatRow({
    marker: " ",
    label: shortModelLabel(price.name),
    estimate: formatUsd(estimateUsd(tokens, price)),
    rate: formatRates(price.input, price.output),
  });
  console.log(`${line}  (len ${line.length})`);
}
console.log("prices 2026-11-30 · 0m");
