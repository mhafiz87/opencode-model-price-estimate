import { Plugin } from "@opencode/plugin/tui";
import { TIERS, type Tier } from "./tiers";
import { emptySnapshot, fetchPrices, type ModelPrice, type PriceSnapshot } from "./snapshot";
import { estimateUsd, normalizeTokens } from "./estimate";
import { ageLabel, formatRates, formatUsd, localDate } from "./format";

const PLUGIN_ID = "model-price-estimate";

interface PluginOptions {
  /** Tracked Tier -> pinned model id, overriding Current Model resolution. */
  readonly watchlist?: Readonly<Record<string, string>>;
  /** Provider key -> enabled; absent keys are enabled. */
  readonly providers?: Readonly<Record<string, boolean>>;
  /** One line per Tracked Tier with the tier name instead of the model name. */
  readonly compact?: boolean;
  /** Cadence of the staleness check while the TUI runs. Default 60 minutes. */
  readonly refreshIntervalMinutes?: number;
  readonly modelsDevUrl?: string;
}

const NAME_WIDTH = 20;

export default Plugin.define({
  id: PLUGIN_ID,
  setup(context) {
    const options: PluginOptions = context.options ?? {};
    const [snapshot, setSnapshot] = context.storage.store("price-snapshot", { initial: emptySnapshot() });
    const theme = context.theme;
    const warning =
      (context.theme.text.feedback as Record<string, { base?: typeof theme.text.base } | undefined>).warning?.base ??
      context.theme.text.base;

    let inflight: Promise<void> | undefined;

    /** Fetch at most once per calendar day; `force` (manual refresh) ignores the daily gate. */
    const refresh = (force: boolean, notify: boolean): Promise<void> => {
      if (!force && snapshot.fetchedDate === localDate()) return Promise.resolve();
      if (inflight) return inflight;
      const pending = (async () => {
        try {
          const models = await fetchPrices({
            url: options.modelsDevUrl,
            providers: options.providers,
            watchlist: options.watchlist,
          });
          setSnapshot((draft) => {
            draft.models = models;
            draft.fetchedAt = Date.now();
            draft.fetchedDate = localDate();
            draft.error = null;
          });
          if (notify)
            context.ui.toast.show({
              title: "Model prices",
              message: `Refreshed ${Object.keys(models).length} model prices`,
              variant: "success",
            });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          setSnapshot((draft) => {
            draft.error = message;
          });
          if (notify)
            context.ui.toast.show({
              title: "Model prices",
              message: `Refresh failed: ${message} — showing cached prices`,
              variant: "error",
            });
        } finally {
          inflight = undefined;
        }
      })();
      inflight = pending;
      return pending;
    };

    // 1st use today: fetch in the background. Hourly date check covers a TUI open past midnight.
    void refresh(false, false);
    const intervalMinutes = Math.max(1, options.refreshIntervalMinutes ?? 60);
    const timer = setInterval(() => void refresh(false, false), intervalMinutes * 60_000);

    context.keymap.layer(() => ({
      mode: "global",
      priority: 10,
      commands: [
        {
          id: `${PLUGIN_ID}.refresh`,
          title: "Refresh model prices",
          group: "Prices",
          palette: true,
          slash: { name: "price-refresh", aliases: ["model-prices"] },
          run: () => refresh(true, true),
        },
      ],
      bindings: [`${PLUGIN_ID}.refresh`],
    }));

    const trackedTiers = TIERS.filter((tier) => options.providers?.[tier.provider] !== false);

    const EstimateRow = (props: { tier: Tier; sessionID: () => string; actualModelID: () => string | undefined }) => {
      const active = () => {
        const price = snapshot.models[props.tier.tier];
        return !!price && !!props.actualModelID() && price.id === props.actualModelID();
      };
      return (
        <text
          fg={active() ? theme.text.base : theme.text.muted}
        >
          {() => {
            const price: ModelPrice | undefined = snapshot.models[props.tier.tier];
            const session = context.data.session.get(props.sessionID());
            const tokens = normalizeTokens(session?.tokens);
            const label = options.compact ? props.tier.tier : (price?.name ?? props.tier.tier);
            const estimate = price
              ? formatUsd(estimateUsd(tokens, price))
              : snapshot.fetchedAt === null
                ? "…"
                : "—";
            const rates = !options.compact && price ? `  ${formatRates(price.input, price.output)}` : "";
            const name = label.length > NAME_WIDTH ? `${label.slice(0, NAME_WIDTH - 1)}…` : label;
            return `${active() ? "▸" : " "} ${name.padEnd(NAME_WIDTH)}${estimate.padStart(8)}${rates}`;
          }}
        </text>
      );
    };

    const Panel = (props: { sessionID: string }) => {
      const sessionID = () => props.sessionID;
      const actualModelID = () =>
        context.data.session.get(props.sessionID)?.model?.id ?? context.ui.model.current()?.modelID;
      const header = () => {
        const session = context.data.session.get(props.sessionID);
        const cost = formatUsd(session?.cost);
        const id = actualModelID();
        const tracked = Object.values(snapshot.models).some((price) => price.id === id);
        return `session ${!tracked && id ? `${id}  ` : ""}${cost}`;
      };
      return (
        <box>
          <text fg={theme.text.faint}>{header}</text>
          {trackedTiers.map((tier) => (
            <EstimateRow tier={tier} sessionID={sessionID} actualModelID={actualModelID} />
          ))}
        </box>
      );
    };

    const Footer = () => (
      <text
        fg={snapshot.error || snapshot.fetchedDate !== localDate() ? warning : theme.text.faint}
      >
        {() => {
          if (snapshot.fetchedAt === null)
            return snapshot.error ? `prices: ${snapshot.error.slice(0, 40)}` : "prices: fetching…";
          const stale = snapshot.fetchedDate !== localDate();
          const age = ageLabel(snapshot.fetchedAt);
          return `${stale || snapshot.error ? "⚠" : "prices"} ${snapshot.fetchedDate ?? ""} · ${age}`;
        }}
      </text>
    );

    const unregisterContent = context.ui.slot({
      append: "sidebar.content",
      render: ({ sessionID }) => <Panel sessionID={sessionID} />,
    });
    const unregisterFooter = context.ui.slot({
      append: "sidebar.footer",
      render: () => <Footer />,
    });

    return () => {
      clearInterval(timer);
      unregisterContent();
      unregisterFooter();
    };
  },
});
