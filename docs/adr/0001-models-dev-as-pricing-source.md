# models.dev as the sole pricing source

We need per-model list prices across OpenAI, Anthropic and DeepSeek. We fetch them from `https://models.dev/api.json` — the same registry OpenCode itself displays prices from — instead of scraping three vendor pricing pages. One endpoint, structured data, and the numbers match what OpenCode already trusts.

## Considered Options

- Scraping vendor pricing pages: three brittle HTML parsers for data models.dev publishes as JSON. Deferred, not rejected — a future branch may add a vendor scraper for prices models.dev lags on (it can trail vendor pages by a day or two).

## Consequences

- Prices shown can lag official pages; the sidebar therefore always shows the snapshot age.
