import { fetchPrices } from "../src/snapshot.ts";
import { estimateUsd, normalizeTokens } from "../src/estimate.ts";
import { formatUsd } from "../src/format.ts";

const models = await fetchPrices();
const tokens = normalizeTokens({
  input: 12_000,
  output: 3_000,
  reasoning: 2_000,
  cache: { read: 480_000, write: 60_000 },
});
console.log(`${"tier".padEnd(7)} ${"model".padEnd(24)} ${"in/1M".padStart(7)} ${"out/1M".padStart(7)}  est(sample session)`);
for (const [tier, price] of Object.entries(models)) {
  console.log(
    `${tier.padEnd(7)} ${price.id.padEnd(24)} ${String(price.input).padStart(7)} ${String(price.output).padStart(7)}  ${formatUsd(estimateUsd(tokens, price))}`,
  );
}
