# opencode-model-price-estimate

An OpenCode TUI sidebar plugin that shows, for each frontier **Tier** (see [GLOSSARY.md](./GLOSSARY.md)), the **Current Model**'s list prices and a **Session Estimate**: what the current session's token usage would have cost on each of them.

```
session $0.31
OpenAI
  6.2 Astra         $1.09 8/40
  6.2 Sol          $0.272 2/10
  6.1 Terra        $0.136 1/5
  6 Luna           $0.016 0.1/0.5

Anthropic
  Fable 5.2        $0.992 8/40
▸ Opus 5.5         $0.544 4/20
  Sonnet 5.5       $0.272 2/10
  Haiku 5.5        $0.016 0.1/0.5

DeepSeek
  V4 Pro          $0.0284 0.66/1.98
  V4.1 Flash     $0.0062 0.15/0.6

Z.AI
  GLM-5.4          $0.164 1.4/4.4
  GLM-5.3-Flash   $0.0187 0.15/0.5
prices 2026-11-30 · 2h
```

## Reading the sidebar

Models are grouped under their **Provider** header (the models.dev provider name); each row is a Tier's Current Model, formatted as: `<Display Label>  <Session Estimate>  <list price tag>`.

- **Display Label**: the model name without its parent prefix and build tags — `DeepSeek V4.1 Flash 1017` shows as `V4.1 Flash` — truncated at 15 characters.
- **Session Estimate** (the first `$` figure, e.g. `$0.272`): what your current session's tokens *would have cost* on that model — a comparison number, not a bill.
- **List price tag** (e.g. `2/10`): the model's vendor prices in USD per million tokens — input/output. `2/10` means $2 per 1M input tokens and $10 per 1M output tokens; `0.1/0.5` means $0.10 in / $0.50 out. The sidebar gives plugin content 37 columns, so rows are budgeted to fit and the rate tag is dropped first if a pinned model's strings won't fit.
- **`▸` marker**: the row matching the model your session is actually running (otherwise the model's own id is shown next to the header).
- **Collapsible groups**: click a provider header to collapse it (`▾` → `▸`); a collapsed header shows the group's cheapest estimate (`▸ OpenAI  from $0.016`). Groups start expanded and remember their state across restarts. Hovering a header highlights it. Not applicable in `compact` mode.
- **Header** (`session $0.31`): what the session actually cost so far.
- **Footer** (`prices 2026-11-30 · 2h`): when the Price Snapshot was fetched and its age; `⚠` marks a stale snapshot or a failed last refresh.

## What it tracks

Twelve Tiers, one Current Model each, auto-detected daily as the newest non-deprecated, non-specialty model by release date (dated snapshots and variants like `-healthcare` are excluded by construction):

| Provider | Tiers |
| --- | --- |
| OpenAI | `astra` · `sol` · `terra` · `luna` |
| Anthropic | `fable` · `opus` · `sonnet` · `haiku` |
| DeepSeek | `pro` · `flash` |
| Z.AI | `glm` · `glm-flash` |

## How it works

- **Prices**: fetched once a day from [models.dev](https://models.dev) — the registry OpenCode itself uses — on the first TUI start of the day, plus an hourly staleness check. The last snapshot survives offline periods; the sidebar footer always shows its age (`⚠` when stale or after a failed fetch). See [ADR 0001](./docs/adr/0001-models-dev-as-pricing-source.md).
- **Estimate**: the focused session's recorded token breakdown (uncached input, cache read/write, output, reasoning) multiplied by each model's short-context list prices, USD. It is a comparison figure, not a bill — a different model would have cached and tokenized differently, and long-context surcharges are ignored ([ADR 0002](./docs/adr/0002-ignore-long-context-tiers.md)).
- Subagent (child) sessions are not included; the estimate is for the visible session only.

## Commands

- `/price-refresh` (aliases: `/model-prices`, command palette "Refresh model prices") — force a fetch and report via toast.
- `/price-collapse` (command palette "Collapse / expand price groups") — collapse every provider group, or expand them all if any is still open. Clicking a group header collapses/expands that group alone.
- `/price-compact` (command palette "Toggle compact price view") — toggle compact view; `/price-compact on` / `/price-compact off` set it explicitly. The choice is **persisted** and overrides the `compact` cli.json option until reset. Each run confirms state via toast.

## Install

Point OpenCode's global CLI config (`~/.config/opencode/cli.json`) at the package:

```json
{
  "plugins": [
    {
      "package": "file:///absolute/path/to/opencode-model-price-estimate",
      "options": {}
    }
  ]
}
```

### Options

| Option | Default | Meaning |
| --- | --- | --- |
| `watchlist` | `{}` | Pin a Tier to a model id, e.g. `{ "sol": "gpt-6.1-sol" }` |
| `providers` | all enabled | Disable a provider block, e.g. `{ "deepseek": false }` |
| `compact` | `false` | Flat list: no Provider headers or separators, tier name instead of Display Label, no rate tags. Runtime override via `/price-compact` (persisted) wins over this option |
| `refreshIntervalMinutes` | `60` | Cadence of the daily-rollover staleness check |
| `modelsDevUrl` | models.dev API | Override the pricing endpoint |

## Development

```sh
npm install
npm test        # vitest: tier resolution, snapshot fetching, estimation, formatting
npm run typecheck
npm run check:live   # resolve the Watchlist against real models.dev data
```
