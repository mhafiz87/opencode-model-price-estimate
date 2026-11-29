# Ignore long-context pricing tiers in Session Estimates

OpenAI repriced prompts above 272K input tokens at 2× input and 1.5× output for the whole request, and Anthropic tiers some models past 100K context. Session Estimates always use short-context List Prices and never apply these tiers. A session record carries an aggregate Token Breakdown, not per-request context sizes, so correct tier attribution isn't cheaply available — and almost no session crosses the threshold.

## Consequences

- Sessions that routinely cross 272K under-report their estimates on OpenAI tiers. Deliberate simplification; revisit with per-request data if it ever matters.
