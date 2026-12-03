# Model Price Estimate

An OpenCode sidebar plugin that tracks list prices of one current model per frontier Tier, refreshed once a day, and estimates what the current session would have cost on each of them.

## Language

### Tracking

**Provider**:
A model vendor whose published name labels a sidebar group — OpenAI, Anthropic, DeepSeek, Z.AI as listed on models.dev.
_Avoid_: vendor, parent

**Tier**:
A named model family we track exactly one model for — `astra` · `sol` · `terra` · `luna` · `fable` · `opus` · `sonnet` · `haiku` · `pro` · `flash` · `glm` · `glm-flash` by default.
_Avoid_: family, line, group

**Watchlist Entry**:
A Tier's configuration: either a pinned model ID or the Tier itself, left to resolve to its **Current Model**.

**Current Model**:
The newest non-deprecated, non-specialty model of a **Tier**. Specialty variants (limited-access, experimental) and dated snapshots are never a **Current Model**.
_Avoid_: latest model, newest release

### Prices

**Price Snapshot**:
One day's **list prices** for the Watchlist, together with the moment it was fetched. At most one fetch per calendar day; the last Snapshot survives offline periods.
_Avoid_: cache, price table, quote

**List Price**:
The vendor's published USD price per million tokens for one token category, uncached-input or otherwise. Every rate in a **Price Snapshot** is a List Price at short context.
_Avoid_: cost, tariff

### Estimating

**Token Breakdown**:
A session's recorded counts of uncached input, cache-read, cache-write, output and reasoning tokens — the raw material of a **Session Estimate**.
_Avoid_: usage stats

**Session Estimate**:
The hypothetical USD cost of running a session's **Token Breakdown** on a Watchlist Entry's **Current Model** at its **List Prices**. It is a comparison figure, not a bill: a different model would have cached and tokenized differently.
_Avoid_: projection, forecast, what-if cost

**Display Label**:
A **Current Model**'s sidebar name with its parent prefix and build tags stripped (`V4.1 Flash`), grouped under its **Provider**.
_Avoid_: short name, alias
